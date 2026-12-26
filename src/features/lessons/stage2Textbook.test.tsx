import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { findDialogueLine, hsk2Textbook, hsk2TextbookMeta, textbookLesson } from '@/data/content/hsk1Textbook'
import { curriculumStages } from '@/data/curriculum/stages'
import { findLesson } from '@/data/lessons/lessons'
import { vocabLibrary } from '@/features/vocabulary/library'
import { unitVocabulary } from '@/features/vocabulary/unitVocab'
import { createDefaultProfile, localProfileRepository } from '@/services/profile/profile'
import { NO_ANSWER_KEY, resolveCards } from './content'
import { buildQuiz, createRng } from './quiz'

const stage2 = curriculumStages.find((s) => s.id === 'stage-2')!

describe('Giáo trình chuẩn HSK 2 data', () => {
  it('has 15 lessons of 4 dialogues; every line has Pinyin and the book’s Vietnamese; every lesson has notes and 5 questions', () => {
    expect(hsk2Textbook.map((l) => l.lesson)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1))
    for (const l of hsk2Textbook) {
      expect(l.texts, `bài ${l.lesson}`).toHaveLength(4)
      expect(l.notes.length, `bài ${l.lesson}`).toBeGreaterThan(0)
      expect(l.questions, `bài ${l.lesson}`).toHaveLength(5)
      expect(l.questionsKind).toBe('comprehension')
      expect(l.bookPage).toBe(16 + 8 * (l.lesson - 1))
      for (const line of l.texts.flatMap((t) => t.lines)) {
        expect(line.zh).toMatch(/\p{Script=Han}|^\d+。$/u) // bài 8 bài khóa 3: “317。” (số phòng, Sān yāo qī) as printed
        expect(line.pinyin.trim()).not.toBe('')
        expect(line.vi!.trim()).not.toBe('')
      }
    }
  })
  it('records what is not transcribed and the corrected misprint', () => {
    expect(hsk2TextbookMeta.missing).toMatch(/nghe/)
    expect(hsk2TextbookMeta.missing).toMatch(/đề thi thử/)
    const q = textbookLesson(12, 2)!.questions.find((x) => x.correction)
    expect(q?.pinyin).toContain('dìdi')
    expect(q?.correction).toMatch(/d'di/)
  })
  it('HSK 1 and HSK 2 lookups stay separate', () => {
    expect(textbookLesson(1, 2)!.titleZh).toBe('九月去北京旅游最好。')
    expect(textbookLesson(1)!.titleZh).not.toBe(textbookLesson(1, 2)!.titleZh)
    expect(findDialogueLine('王方，昨天和你一起唱歌的人是谁？', 2)).not.toBeNull()
    expect(findDialogueLine('王方，昨天和你一起唱歌的人是谁？')).toBeNull()
  })
})

describe('Stage 2 textbook units', () => {
  it('s2-u1…u15 follow the textbook: vocabulary, dialogues, notes, phonetics/characters/application, warm-up/pictures/culture, workbook', () => {
    const units = stage2.units.slice(0, 15)
    expect(units.map((u) => u.id)).toEqual(Array.from({ length: 15 }, (_, i) => `s2-u${i + 1}`))
    for (const u of units) {
      const n = u.order
      expect(u.termZh).toBe(textbookLesson(n, 2)!.titleZh)
      expect(u.lessonIds).toEqual((n === 15 ? [1, 2, 3, 4, 5, 6, 7] : [1, 2, 3, 4, 5, 6]).map((k) => `s2-u${n}-l${k}`))
      const practice = (kinds: string[]) => [{ type: 'cards', selector: { kind: 'hsk1Practice', lesson: n, book: 2, kinds } }]
      expect(findLesson(`s2-u${n}-l4`)!.steps).toEqual(practice(['phonetics', 'hanzi', 'application']))
      expect(findLesson(`s2-u${n}-l5`)!.steps).toEqual(practice(['warmup', 'exercise', 'culture']))
      expect(findLesson(`s2-u${n}-l6`)!.steps).toEqual(practice(['workbook']))
      expect(findLesson(`s2-u${n}-l2`)!.steps[0]).toEqual({ type: 'cards', selector: { kind: 'hsk1Dialogue', lesson: n, book: 2 } })
    }
  })
  it('unit vocabulary holds every new word of the lesson with the book’s Pinyin and meaning', () => {
    for (const l of hsk2Textbook) {
      const unit = unitVocabulary(`s2-u${l.lesson}`)
      for (const w of l.texts.flatMap((t) => t.words)) {
        const entry = unit.find((v) => v.hanzi === w.hanzi && v.pinyin.replace(/\s/g, '') === w.pinyin.replace(/\s/g, ''))
        expect(entry, `bài ${l.lesson} ${w.hanzi}`).toBeDefined()
        expect(entry!.sources.some((s) => s.startsWith('GTC-'))).toBe(true)
      }
    }
    // Cards follow the book's new-word order.
    const words1 = textbookLesson(1, 2)!.texts.flatMap((t) => t.words.map((w) => w.hanzi))
    expect(resolveCards({ kind: 'vocabulary', unit: 's2-u1' }).map((c) => (c.kind === 'item' ? c.big : ''))).toEqual(words1)
    // New words keep the textbook meaning; words already taught in HSK 1 keep their entry and gain the HSK 2 unit.
    expect(vocabLibrary.find((v) => v.hanzi === '旅游')).toMatchObject({ hsk2Lesson: 1, unitIds: ['s2-u1'] })
    const shared = vocabLibrary.filter((v) => v.hsk1Lesson && v.hsk2Lesson)
    expect(shared.length).toBeGreaterThan(0)
    for (const v of shared) expect(v.unitIds).toEqual(expect.arrayContaining([`s1-u${v.hsk1Lesson}`, `s2-u${v.hsk2Lesson}`]))
  })
  it('cards cite the HSK 2 book and use their own ids', () => {
    const dialogue = resolveCards({ kind: 'hsk1Dialogue', lesson: 11, book: 2 })
    expect(dialogue.map((c) => c.id)).toEqual([1, 2, 3, 4].map((t) => `hsk2-11-text-${t}`))
    expect(dialogue[0]!.sources).toEqual(['GTC-HSK2 tr.96'])
    const notes = resolveCards({ kind: 'hsk1Grammar', lesson: 11, book: 2 })
    expect(notes.find((c) => c.id === 'hsk2-11-questions')).toMatchObject({ title: 'Trả lời câu hỏi theo nội dung bài học', sources: ['GTC-HSK2 tr.99'] })
    for (const c of notes)
      if (c.kind === 'rule') for (const e of c.examples) if (e.pinyin && e.note !== 'chú giải') expect(e.pinyin).toBe(findDialogueLine(e.hanzi, 2)?.pinyin)
  })
  it('every textbook quiz step yields questions from the same HSK 2 lesson', () => {
    for (const u of stage2.units.slice(0, 15))
      for (const id of u.lessonIds)
        for (const step of findLesson(id)!.steps) {
          if (step.type !== 'quiz') continue
          const qs = buildQuiz(step, createRng(5))
          expect(qs.length, `${id} ${step.generator}`).toBeGreaterThan(0)
          const lines = step.lesson ? textbookLesson(step.lesson, 2)!.texts.flatMap((t) => t.lines) : []
          for (const q of qs) {
            expect(new Set(q.options).size).toBe(q.options.length)
            const answer = q.options[q.answerIndex]!
            if (step.generator === 'dialogue-meaning') expect(lines.some((l) => l.zh === q.promptZh && l.vi === answer)).toBe(true)
            if (step.generator === 'dialogue-pinyin') expect(lines.some((l) => l.zh === q.promptZh && l.pinyin === answer)).toBe(true)
            if (step.generator === 'dialogue-listen') expect(lines.some((l) => l.zh === answer)).toBe(true)
            if (step.generator === 'dialogue-reply') expect(textbookLesson(step.lesson!, 2)!.texts.some((t) => t.lines.some((l, i) => l.zh === q.promptZh && t.lines[i + 1]?.zh === answer))).toBe(true)
          }
        }
  })
})

describe('Giáo trình chuẩn HSK 2 phonetics, characters and application', () => {
  it('every lesson has phonetics, characters and application sections from its own pages', () => {
    for (const l of hsk2Textbook) {
      const kinds = new Set(l.sections.map((s) => s.kind))
      for (const k of ['phonetics', 'hanzi', 'application', 'warmup', 'exercise', 'workbook']) expect(kinds.has(k as never), `bài ${l.lesson} ${k}`).toBe(true)
      expect(kinds.has('culture')).toBe([5, 10, 15].includes(l.lesson))
      for (const s of l.sections.filter((x) => x.kind !== 'workbook')) {
        expect(s.page).toBeGreaterThanOrEqual(l.bookPage - 1) // warm-up is on the lesson's first page, before the dialogues
        expect(s.page).toBeLessThan(l.bookPage + 8)
      }
    }
  })
  it('practice cards show every section, cite the HSK 2 page and mark application activities as self-practice', () => {
    for (const l of hsk2Textbook) {
      const cards = resolveCards({ kind: 'hsk1Practice', lesson: l.lesson, book: 2 })
      for (const [i, s] of l.sections.entries()) {
        const own = cards.filter((c) => c.id === `hsk2-${l.lesson}-${s.kind}-${i + 1}` || c.id.startsWith(`hsk2-${l.lesson}-${s.kind}-${i + 1}-table`))
        expect(own.length, `bài ${l.lesson} ${s.titleZh}`).toBeGreaterThan(0)
        for (const c of own) expect(c.sources).toEqual([`${s.kind === 'workbook' ? 'SBT' : 'GTC'}-HSK2 tr.${s.page}`])
        const rule = own.find((c) => c.kind === 'rule')
        if (['application', 'warmup', 'exercise', 'workbook'].includes(s.kind)) expect(rule?.kind === 'rule' && rule.body).toContain(NO_ANSWER_KEY)
        if (s.image) expect(rule?.kind === 'rule' && rule.image).toEqual(s.image)
      }
    }
    // `kinds` keeps only the requested sections.
    const wb = resolveCards({ kind: 'hsk1Practice', lesson: 3, book: 2, kinds: ['workbook'] })
    expect(wb.length).toBeGreaterThan(0)
    expect(wb.every((c) => c.id.startsWith('hsk2-3-workbook-'))).toBe(true)
    // HSK 1 practice cards are unchanged.
    expect(resolveCards({ kind: 'hsk1Practice', lesson: 1 })[0]!.id).toMatch(/^hsk1-1-/)
  })
})

describe('HSK 2 warm-up, picture exercises, culture and workbook', () => {
  it('workbook lessons hold reading parts 1–4 (questions 16–35) and character parts, each with its question numbers', () => {
    for (const l of hsk2Textbook) {
      const wb = l.sections.filter((s) => s.kind === 'workbook')
      expect(wb.length, `bài ${l.lesson}`).toBe(l.lesson <= 6 ? 7 : 6)
      const labels = wb.flatMap((s) => s.items.map((i) => i.label))
      for (let q = 16; q <= 35; q++) expect(labels, `bài ${l.lesson} câu ${q}`).toContain(`Câu ${q}`)
      // Reading part 1 and character part 2 need the printed pictures.
      expect(wb[0]!.image?.src).toMatch(/^textbook\/hsk2\/sbt-/)
      expect(wb.find((s) => s.titleZh.startsWith('汉字 第二部分'))?.image).toBeDefined()
      for (const s of wb) expect(s.page).toBeGreaterThanOrEqual(7)
    }
  })
  it('the picture-matching warm-up and the picture exercise have pictures; culture notes carry the book’s Chinese and Vietnamese text', () => {
    for (const l of hsk2Textbook) {
      expect(l.sections.find((x) => x.kind === 'warmup')?.image, `bài ${l.lesson}`).toBeDefined()
      expect(l.sections.find((x) => x.kind === 'exercise')?.image, `bài ${l.lesson}`).toBeDefined()
      for (const s of l.sections.filter((x) => x.kind === 'culture')) {
        expect(s.bodyZh).toBeTruthy()
        expect(s.bodyVi).toBeTruthy()
      }
    }
  })
  it('shows labels and corrected misprints as notes on the examples', () => {
    const cards = resolveCards({ kind: 'hsk1Practice', lesson: 4, book: 2, kinds: ['exercise'] })
    const ex = cards.flatMap((c) => (c.kind === 'rule' ? c.examples : []))
    expect(ex.some((e) => e.pinyin?.includes('xiǎng') && /xǎng/.test(e.note ?? ''))).toBe(true)
    const wb = resolveCards({ kind: 'hsk1Practice', lesson: 1, book: 2, kinds: ['workbook'] })
    expect(wb[0]!.kind === 'rule' && wb[0]!.examples[0]!.note).toBe('Câu 16')
    expect(wb[0]!.sources).toEqual(['SBT-HSK2 tr.10'])
  })
})

describe('Stage 2 textbook lesson player', () => {
  it('plays the dialogue lesson of HSK 2 bài 11 to the end and records it', async () => {
    const user = userEvent.setup()
    localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
    render(
      <LearnerDataProvider>
        <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: ['/bai-hoc/s2-u11-l2'] })} />
      </LearnerDataProvider>,
    )
    await user.click(await screen.findByRole('button', { name: 'Bắt đầu' }))
    const dialogue = screen.getByRole('list', { name: /Bài khóa 1 · Ở quán karaoke/ })
    expect(within(dialogue).getByText('王方，昨天和你一起唱歌的人是谁？')).toBeInTheDocument()
    expect(within(dialogue).getByText('Wáng Fāng, zuótiān hé nǐ yìqǐ chàng gē de rén shì shéi?')).toBeInTheDocument()
    expect(screen.getByText(/Nguồn: Giáo trình chuẩn HSK 2, tr\.96/)).toBeInTheDocument()
    for (let guard = 0; guard < 80; guard++) {
      const quiz = screen.queryByRole('group')
      if (quiz) await user.click(within(quiz).getAllByRole('button')[0]!)
      const finish = screen.queryByRole('button', { name: /Hoàn thành/ })
      if (finish) {
        await user.click(finish)
        break
      }
      await user.click(screen.getByRole('button', { name: /Tiếp tục/ }))
    }
    const progress = JSON.parse(window.localStorage.getItem('bloomingo.progress.v1') ?? '{}')
    expect(progress.completedLessonIds).toContain('s2-u11-l2')
  }, 15_000)
  it('shows the workbook lesson with its page picture and the workbook as source', async () => {
    const user = userEvent.setup()
    localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
    render(
      <LearnerDataProvider>
        <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: ['/bai-hoc/s2-u2-l6'] })} />
      </LearnerDataProvider>,
    )
    await user.click(await screen.findByRole('button', { name: 'Bắt đầu' }))
    expect(screen.getByText(/Phần đọc 1/)).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /Sách bài tập HSK 2, bài 2/ })).toHaveAttribute('src', expect.stringMatching(/textbook\/hsk2\/sbt-l02-r1\.jpg$/))
    expect(screen.getByText(/Nguồn: Sách bài tập HSK 2, tr\.20/)).toBeInTheDocument()
    expect(screen.getByText(NO_ANSWER_KEY)).toBeInTheDocument()
  })
})
