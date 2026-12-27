import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { findDialogueLine, hsk4Textbook, hsk4TextbookMeta, textbookLesson } from '@/data/content/hsk1Textbook'
import { hsk4Appendix } from '@/data/content/hsk4Appendix'
import { curriculumStages } from '@/data/curriculum/stages'
import { findLesson } from '@/data/lessons/lessons'
import { vocabLibrary } from '@/features/vocabulary/library'
import { unitVocabulary } from '@/features/vocabulary/unitVocab'
import { ANSWER_KEY_NEXT, NO_ANSWER_KEY, NO_TRANSLATION, resolveCards } from './content'
import { LessonCardView } from './LessonCards'
import { buildQuiz, createRng } from './quiz'

/** Recordings shipped under public/ (keys only; nothing is loaded). */
const recordings = new Set(Object.keys(import.meta.glob('/public/audio/hsk4/*.mp3', { query: '?url' })))
const stage4 = curriculumStages.find((s) => s.id === 'stage-4')!

describe('Giáo trình chuẩn HSK 4 (Tập 1) data', () => {
  it('has 10 lessons of 5 texts with Pinyin, a recording each and no invented translation; texts 4–5 are paragraphs', () => {
    expect(hsk4Textbook.map((l) => l.lesson)).toEqual(Array.from({ length: 10 }, (_, i) => i + 1))
    for (const l of hsk4Textbook) {
      expect(l.texts.map((t) => t.n), `bài ${l.lesson}`).toEqual([1, 2, 3, 4, 5])
      expect(l.notes.length, `bài ${l.lesson}`).toBeGreaterThan(0)
      for (const t of l.texts) {
        expect(t.audio).toBe(`audio/hsk4/${String(l.lesson).padStart(2, '0')}-${t.n}.mp3`)
        expect(recordings.has(`/public/${t.audio}`), t.audio).toBe(true)
        expect(t.words.length, `bài ${l.lesson} bài khóa ${t.n}`).toBeGreaterThan(0)
        expect(t.lines.every((x) => x.speaker === null)).toBe(t.n >= 4)
        expect(Boolean(t.sceneZh && t.scenePinyin)).toBe(t.n <= 3)
        for (const line of t.lines) {
          expect(line.pinyin.trim()).not.toBe('')
          expect(line.vi).toBeNull()
        }
      }
    }
    expect(recordings.size).toBe(50)
    expect(hsk4TextbookMeta.translation).toMatch(/không in bản dịch/)
    expect(hsk4TextbookMeta.missing).not.toMatch(/热身/)
  })
  it('HSK 4 lookups stay separate from the other books', () => {
    expect(textbookLesson(10, 4)!.titleZh).toBe('幸福的标准')
    expect(textbookLesson(11, 4)).toBeUndefined()
    expect(findDialogueLine('你最近是不是工作特别忙？', 4)?.pinyin).toBe('Nǐ zuìjìn shì bu shì gōngzuò tèbié máng?')
    expect(findDialogueLine('你最近是不是工作特别忙？', 3)).toBeNull()
  })
})

describe('Stage 4 units', () => {
  it('s4-u1…u10 hold new words, texts and notes of each lesson; no sentence-meaning quiz', () => {
    expect(stage4.units.map((u) => u.id)).toEqual(Array.from({ length: 10 }, (_, i) => `s4-u${i + 1}`))
    for (const u of stage4.units) {
      const n = u.order
      expect(u.termZh).toBe(textbookLesson(n, 4)!.titleZh)
      expect(u.lessonIds).toEqual((n === 10 ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5]).map((k) => `s4-u${n}-l${k}`))
      expect(findLesson(`s4-u${n}-l2`)!.steps[0]).toEqual({ type: 'cards', selector: { kind: 'hsk1Dialogue', lesson: n, book: 4 } })
      for (const id of u.lessonIds)
        for (const step of findLesson(id)!.steps) {
          if (step.type !== 'quiz') continue
          expect(step.generator).not.toBe('dialogue-meaning')
          expect(buildQuiz(step, createRng(7)).length, `${id} ${step.generator}`).toBeGreaterThan(0)
        }
    }
  })
  it('unit vocabulary holds every new word with the book’s Pinyin and meaning', () => {
    for (const l of hsk4Textbook) {
      const unit = unitVocabulary(`s4-u${l.lesson}`)
      for (const w of l.texts.flatMap((t) => t.words)) expect(unit.some((v) => v.hanzi === w.hanzi && v.pinyin.replace(/\s/g, '') === w.pinyin.replace(/\s/g, '')), `bài ${l.lesson} ${w.hanzi}`).toBe(true)
    }
    expect(vocabLibrary.find((v) => v.hanzi === '橡皮')).toMatchObject({ hsk4Lesson: 10, meaningVi: '(cục) gôm, tẩy', sources: ['GTC-HSK4 tr.131', 'CC-CEDICT'] })
  })
  it('text cards cite the page, carry the recording and say there is no translation; the player is rendered', () => {
    const cards = resolveCards({ kind: 'hsk1Dialogue', lesson: 10, book: 4 })
    expect(cards.map((c) => c.id)).toEqual([1, 2, 3, 4, 5].map((t) => `hsk4-10-text-${t}`))
    const first = cards[0]!
    expect(first).toMatchObject({ kind: 'dialogue', subtitle: '孙月和王静聊王静的生活情况', audioSrc: 'audio/hsk4/10-1.mp3', sources: ['GTC-HSK4 tr.125'] })
    expect(first.kind === 'dialogue' && first.footnote).toContain(NO_TRANSLATION)
    render(
      <LearnerDataProvider>
        <LessonCardView card={first} />
      </LearnerDataProvider>,
    )
    expect(screen.getByLabelText(/File nghe: Bài khóa 1/)).toHaveAttribute('src', '/audio/hsk4/10-1.mp3')
    expect(screen.getByText('Sūn Yuè hé Wáng Jìng liáo Wáng Jìng de shēnghuó qíngkuàng')).toBeInTheDocument()
  })
})

/** Pictures shipped under public/ (keys only). */
const pictures = new Set(Object.keys(import.meta.glob('/public/textbook/hsk4/*.jpg', { query: '?url' })))

describe('HSK 4 warm-up, exercises, extension, application, culture', () => {
  it('every lesson has the printed parts in book order; questions have no Pinyin; answer keys match the numbered items', () => {
    for (const l of hsk4Textbook) {
      const kinds = l.sections.map((s) => s.kind)
      expect(kinds, `bài ${l.lesson}`).toEqual(['warmup', 'warmup', 'exercise', 'exercise', 'exercise', 'exercise', 'extension', 'extension', 'application', 'application', 'culture'])
      const questions = l.sections.filter((s) => s.titleZh === '根据课文内容回答问题').flatMap((s) => s.items)
      expect(questions.length, `bài ${l.lesson}`).toBe(10)
      expect(questions.every((q) => q.pinyin === null && /^Bài khóa [1-5]$/.test(q.label ?? ''))).toBe(true)
      expect(l.sections[0]!.items.every((it) => it.pinyin)).toBe(true)
      const keyed = l.sections.filter((s) => s.answerKey)
      expect(keyed.map((s) => s.titleZh), `bài ${l.lesson}`).toEqual(['给下边的词语选择对应的图片', '选择合适的词语填空', '做一做'].map((t, i) => (i === 0 ? l.sections[0]!.titleZh : t)))
      for (const s of keyed) {
        expect(s.answerKey!.items.length, `bài ${l.lesson} ${s.titleZh}`).toBe(s.items.filter((it) => it.label?.startsWith('Câu')).length)
        if (s.titleZh !== l.sections[0]!.titleZh) for (const a of s.answerKey!.items) expect(s.bodyZh, `bài ${l.lesson} ${a}`).toContain(a)
      }
      for (const s of l.sections) if (s.image) expect(pictures.has(`/public/${s.image.src}`), s.image.src).toBe(true)
    }
  })
  it('lessons 4 and 5 of each unit show the parts; answers come on their own card after the exercise', () => {
    expect(findLesson('s4-u7-l4')!.steps[0]).toEqual({ type: 'cards', selector: { kind: 'hsk1Practice', lesson: 7, book: 4, kinds: ['warmup', 'exercise'] } })
    const cards = resolveCards({ kind: 'hsk1Practice', lesson: 7, book: 4, kinds: ['warmup', 'exercise'] })
    const fill = cards.findIndex((c) => c.id === 'hsk4-7-exercise-6')
    expect(cards[fill]).toMatchObject({ kind: 'rule', sources: ['GTC-HSK4 tr.95'] })
    expect(cards[fill]!.kind === 'rule' && cards[fill]!.body).toContain(ANSWER_KEY_NEXT)
    expect(cards[fill + 1]).toMatchObject({ kind: 'table', id: 'hsk4-7-exercise-6-answers', columns: ['Câu', 'Đáp án'], sources: ['GTC-HSK4 tr.157'] })
    const answers = cards[fill + 1]!
    expect(answers.kind === 'table' && answers.rows[0]).toEqual(['1', '擦'])
    const retell = cards.find((c) => c.id === 'hsk4-7-exercise-5')!
    expect(retell.kind === 'rule' && retell.body).toContain(NO_ANSWER_KEY)
    const l5 = resolveCards({ kind: 'hsk1Practice', lesson: 7, book: 4, kinds: ['extension', 'application', 'culture'] })
    expect(l5.find((c) => c.id === 'hsk4-7-extension-7')).toMatchObject({ kind: 'rule', title: 'Mở rộng · 同字词 — Những từ có chữ giống nhau' })
    expect(l5.find((c) => c.id === 'hsk4-7-culture-11')).toMatchObject({ kind: 'rule', image: { src: 'textbook/hsk4/gtc-l07-2.jpg' } })
  })
})

describe('HSK 4 比一比 answers and culture pictures', () => {
  it('each 比一比 practice has five answers (two worked samples + the printed key) on a card after the exercise', () => {
    for (const l of hsk4Textbook) {
      const compare = l.notes.filter((n) => n.titleZh.startsWith('比一比'))
      expect(compare.length, `bài ${l.lesson}`).toBe(1)
      expect(compare[0]!.practice!.answerKey!.items).toHaveLength(5)
      expect(l.sections.find((s) => s.kind === 'culture')!.image, `bài ${l.lesson}`).toBeDefined()
    }
    const cards = resolveCards({ kind: 'hsk1Grammar', lesson: 1, book: 4 })
    const i = cards.findIndex((c) => c.id.endsWith('-answers'))
    expect(cards[i - 1]!.id).toBe(cards[i]!.id.replace('-answers', '-practice'))
    expect(cards[i]).toMatchObject({ kind: 'table', columns: ['Câu', 'Đáp án'], sources: ['GTC-HSK4 tr.151'] })
    const key = cards[i]!
    expect(key.kind === 'table' && key.rows.map((r) => r[1])).toEqual(['刚/刚才', '刚', '刚才', '刚才', '刚'])
  })
})

describe('HSK 4 appendix', () => {
  it('lists all 300 new words by page, proper names, supplementary words with levels and related words', () => {
    const main = hsk4Textbook.flatMap((l) => l.texts.flatMap((t) => t.words.filter((w) => !w.supplementary).map((w) => `${w.hanzi}|${w.pinyin}|${l.lesson}`)))
    expect(hsk4Appendix.words.map((w) => `${w.hanzi}|${w.pinyin}|${w.lesson}`).sort()).toEqual(main.sort())
    expect(hsk4Appendix.words[0]).toMatchObject({ hanzi: '爱情', page: 137 })
    expect(hsk4Appendix.words.at(-1)).toMatchObject({ hanzi: '作家', page: 146 })
    expect(hsk4Appendix.proper).toHaveLength(15)
    expect(hsk4Appendix.supplementary.filter((w) => w.level).map((w) => w.hanzi)).toEqual(['精神', '亮', '面对'])
    expect(hsk4Appendix.related.find((w) => w.hanzi === '面试')).toMatchObject({ pinyin: 'miànshì', lesson: 3, learned: ['见面', '考试'] })
    const cards = resolveCards({ kind: 'hsk4Appendix' })
    expect(cards.filter((c) => c.id.includes('words-'))).toHaveLength(10)
    expect(findLesson('s4-u10-l6')!.steps[0]).toEqual({ type: 'cards', selector: { kind: 'hsk4Appendix' } })
  })
})
