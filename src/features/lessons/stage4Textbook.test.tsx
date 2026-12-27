import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { findDialogueLine, hsk4Textbook, hsk4TextbookMeta, textbookLesson } from '@/data/content/hsk1Textbook'
import { curriculumStages } from '@/data/curriculum/stages'
import { findLesson } from '@/data/lessons/lessons'
import { vocabLibrary } from '@/features/vocabulary/library'
import { unitVocabulary } from '@/features/vocabulary/unitVocab'
import { NO_TRANSLATION, resolveCards } from './content'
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
    expect(hsk4TextbookMeta.missing).toMatch(/热身/)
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
      expect(u.lessonIds).toEqual([1, 2, 3].map((k) => `s4-u${n}-l${k}`))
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
