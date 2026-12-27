import { describe, expect, it } from 'vitest'
import flagsJson from '../../../data/content_flags.json'
import { hanziData, numbersData, pinyinData } from '@/data/content/foundations'
import { curriculumStages } from '@/data/curriculum/stages'
import { lessons } from '@/data/lessons/lessons'
import { resolveCards, usableExamples, type LessonCard } from './content'
import { buildScreens } from './lessonFlow'
import { buildQuiz, createRng, type Question } from './quiz'

const SEEDS = [1, 2, 3, 42, 2026]
const cardText = (c: LessonCard) => JSON.stringify(c)

describe('lesson catalogue', () => {
  it('has 31 Stage 0 + 58 Stage 1 lessons with unique ids, each belonging to a unit of its stage', () => {
    expect(lessons.filter((l) => l.id.startsWith('s0-'))).toHaveLength(31)
    expect(lessons.filter((l) => l.id.startsWith('s1-'))).toHaveLength(58)
    expect(new Set(lessons.map((l) => l.id)).size).toBe(lessons.length)
    for (const l of lessons) {
      const units = curriculumStages[Number(l.id[1])]!.units
      expect(units.some((u) => u.id === l.unitId && u.lessonIds.includes(l.id))).toBe(true)
    }
  })

  it('s0-u1 and s0-u10 have one vocabulary lesson each, built only from verified vocabulary', () => {
    const units = curriculumStages[0]!.units
    expect(units.find((u) => u.id === 's0-u1')?.lessonIds).toEqual(['s0-u1-l1'])
    expect(units.find((u) => u.id === 's0-u10')?.lessonIds).toEqual(['s0-u10-l1'])
    for (const unit of ['s0-u1', 's0-u10']) {
      const cards = resolveCards({ kind: 'vocabulary', unit })
      expect(cards.length).toBeGreaterThanOrEqual(7)
      for (const c of cards) expect(c.kind === 'item' && c.sources.length >= 2).toBe(true)
    }
  })

  it.each(lessons.map((l) => [l.id, l] as const))('%s builds cards and questions', (_id, lesson) => {
    for (const seed of SEEDS) {
      const screens = buildScreens(lesson, seed)
      expect(screens[0]?.kind).toBe('intro')
      // Topic reviews ("Ôn tập: …") are quiz-only; every other lesson teaches with cards first.
      if (!lesson.title.startsWith('Ôn tập')) expect(screens.filter((s) => s.kind === 'card').length).toBeGreaterThan(0)
      // Textbook self-practice lessons (the book prints no answer key) and the HSK 2–4 appendices teach with cards only.
      const selfPractice = lesson.steps.every((st) => st.type === 'cards' && (st.selector.kind === 'hsk1Practice' || st.selector.kind === 'hsk2Appendix' || st.selector.kind === 'hsk3Appendix' || st.selector.kind === 'hsk4Appendix'))
      expect(screens.filter((s) => s.kind === 'question').length > 0).toBe(!selfPractice)
    }
  })

  it('is deterministic for a given seed', () => {
    const l = lessons[0]!
    expect(JSON.stringify(buildScreens(l, 7))).toBe(JSON.stringify(buildScreens(l, 7)))
  })
})

describe('quiz questions', () => {
  const all: Question[] = lessons.flatMap((l) =>
    SEEDS.flatMap((seed) => {
      const rng = createRng(seed)
      return l.steps.flatMap((s) => (s.type === 'quiz' ? buildQuiz(s, rng) : []))
    }),
  )

  it('always have 2–4 unique options and a valid answer index', () => {
    expect(all.length).toBeGreaterThan(100)
    for (const q of all) {
      expect(q.options.length).toBeGreaterThanOrEqual(2)
      // Order questions list every item to arrange (e.g. all strokes of a character).
      if (q.kind !== 'order') expect(q.options.length).toBeLessThanOrEqual(4)
      // Order questions may repeat an item (三 = 横, 横, 横); identical tiles are interchangeable.
      if (q.kind !== 'order') expect(new Set(q.options).size).toBe(q.options.length)
      expect(q.options[q.answerIndex]).toBeDefined()
    }
  })

  it('mark the correct answer according to the data', () => {
    for (const q of all) {
      const answer = q.options[q.answerIndex]
      const [kind, key] = [q.id.slice(0, 2), q.id.slice(3)]
      if (kind === 'nh') expect(answer).toBe(numbersData.items[Number(key)]?.hanzi)
      if (kind === 'hp') expect(answer).toBe(numbersData.items[Number(key)]?.pinyin)
      if (kind === 'ig') {
        const g = pinyinData.initials.find((i) => i.symbol === key)!.groupNumber
        expect(answer === `Nhóm ${g}` || answer!.startsWith(`Nhóm ${g} – `)).toBe(true)
        // Options name the group only — never its initials (that would give the answer away).
        for (const opt of q.options) expect(opt).not.toMatch(/\(|\b[bpmfdtnlgkh], /)
        expect(q.explanation).toContain(pinyinData.initials.filter((i) => i.groupNumber === g).map((i) => i.symbol).join(', '))
      }
      if (kind === 'ip') expect(answer).toBe(pinyinData.initials.find((i) => i.symbol === key)?.aspirationPair)
      if (kind === 'ie') {
        expect(answer).toBe(key)
        const py = q.prompt.toLowerCase()
        for (const opt of q.options) if (opt !== key) expect(py.startsWith(opt)).toBe(false)
      }
      if (kind === 'rm') expect(answer).toBe(hanziData.radicalsLevel1.find((r) => r.radical === key)?.meaningVi)
      if (kind === 'sn') expect(answer).toBe(hanziData.basicStrokes.find((s) => s.id === key)?.nameVi)
    }
  })

  it('never use flagged content', () => {
    const text = JSON.stringify(all)
    expect(text).not.toContain('Trái tim') // copied 心 meaning removed from 手 (H-rad-shou, resolved)
    for (const q of all) expect(q.promptZh).not.toBe('艹')
    // 一个 is allowed since T-yige was resolved (02/12): it must use the spoken yí form.
    for (const q of all.filter((x) => x.promptZh === '一个')) expect(q.options[q.answerIndex]).toBe('yígè')
  })
})

describe('lesson cards', () => {
  const cards = lessons.flatMap((l) => l.steps.flatMap((s) => (s.type === 'cards' ? resolveCards(s.selector) : [])))

  it('exclude flagged items and fields', () => {
    const text = cards.map(cardText).join('\n')
    expect(text).not.toContain('"big":"艹"')
    expect(text).not.toContain('đầu lưỡi giữa (âm vòm)') // group-6 label flagged
    const s = cards.find((c) => c.kind === 'item' && c.id === 'initial_s')
    expect(s && s.kind === 'item' && s.details.some((d) => d.label === 'Hướng dẫn')).toBe(false)
  })

  it('show Hanzi only together with Pinyin in item/rule examples, and never advanced examples', () => {
    for (const c of cards) {
      if (c.kind === 'table' || c.kind === 'dialogue') continue
      for (const e of c.examples) expect(e.hanzi.length).toBeGreaterThan(0)
    }
    // HSK 2 textbook cards are exempt: the book's own radical note for 贝 mentions 鼎 (tr.125).
    const text = cards.filter((c) => !c.sources.some((x) => x.startsWith('GTC-HSK2'))).map(cardText).join('\n')
    for (const adv of ['鼎', '凹', '凸', '蕊', '沁']) expect(text).not.toContain(adv)
  })

  it('cite their sources', () => {
    for (const c of cards) expect(c.sources.length).toBeGreaterThan(0)
  })
})

describe('content flags', () => {
  const flags = flagsJson.flags as Array<Record<string, unknown> & { id: string; type: string; status: string }>

  it('are unique and typed; resolved ones record how and on what basis', () => {
    expect(new Set(flags.map((f) => f.id)).size).toBe(flags.length)
    for (const f of flags) {
      expect(['missing-data', 'contradiction', 'suspected-error']).toContain(f.type)
      expect(['open', 'resolved']).toContain(f.status)
      if (f.status === 'resolved') {
        expect(typeof f.resolution).toBe('string')
        expect(typeof f.resolvedAt).toBe('string')
        expect((f.resolutionSources as string[]).length).toBeGreaterThan(0)
      }
    }
  })

  it('only resolves flags with user approval or verified evidence (Unihan); everything else stays open', () => {
    const resolved = flags.filter((f) => f.status === 'resolved')
    expect(resolved.map((f) => f.id).sort()).toEqual(
      ['H-rad-shou', 'H-card-niu', 'T-2-hanzi', 'T-4-hanzi', 'T-neutral-hanzi', 'H-card-lu', 'H-card-zhou', 'H-card-trad', 'H-card-wang-guo', 'T-yige', 'P-s-guide'].sort(),
    )
    for (const f of resolved) expect((f as { resolutionSources?: string[] }).resolutionSources?.length, f.id).toBeGreaterThan(0)
    expect(flags.filter((f) => f.status === 'open')).toHaveLength(11)
  })

  it('tone examples now show the verified characters 麻 骂 吗', () => {
    const ex = Object.fromEntries(pinyinData.tones.map((t) => [String(t.tone), t.example?.hanzi]))
    expect(ex).toMatchObject({ '1': '妈', '2': '麻', '3': '马', '4': '骂', neutral: '吗' })
  })
})

describe('radical 手 / 扌 (approved 01/12/2026)', () => {
  const shou = hanziData.radicalsLevel1.find((r) => r.radical === '手')!

  it('has the hand meaning and no text copied from the 心 card', () => {
    expect(shou.meaningVi).toBe('bàn tay')
    expect(shou.usageVi).toContain('hoạt động bằng tay')
    // The flag note documents the removal; the content fields themselves must not contain the copied text.
    expect(JSON.stringify({ m: shou.meaningVi, u: shou.usageVi, e: shou.examples })).not.toContain('Trái tim')
  })

  it('uses 打、找、把、推、拉 for the 扌 form and keeps 拿、手机 only as 手-form examples', () => {
    expect(shou.examples.filter((e) => e.form === '扌').map((e) => e.hanzi)).toEqual(['打', '找', '把', '推', '拉'])
    expect(shou.examples.filter((e) => e.form === '手').map((e) => e.hanzi)).toEqual(['拿', '手机'])
    for (const e of shou.examples) expect(e.pinyin && e.meaningVi).toBeTruthy()
  })

  it('shows all approved examples, labelled with the form they contain', () => {
    expect(shou.examples.some((e) => e.pendingReview)).toBe(false)
    const shown = usableExamples(shou.examples, { showForm: true })
    expect(shown.map((e) => e.hanzi)).toEqual(['打', '找', '把', '推', '拉', '拿', '手机'])
    expect(shown.find((e) => e.hanzi === '打')?.note).toBe('chứa dạng 扌')
    expect(shown.find((e) => e.hanzi === '拿')?.note).toBe('chứa dạng 手')
  })

  it('appears in the radicals lesson now that it is approved', () => {
    const cards = lessons.flatMap((l) => l.steps.flatMap((s) => (s.type === 'cards' ? resolveCards(s.selector) : [])))
    expect(cards.some((c) => c.kind === 'item' && c.big === '手')).toBe(true)
  })

  it('pending examples are never shown', () => {
    const shown = usableExamples([{ hanzi: '找', pinyin: 'zhǎo', meaningVi: 'tìm', pendingReview: true }])
    expect(shown).toEqual([])
  })
})
