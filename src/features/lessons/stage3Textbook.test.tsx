import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { findDialogueLine, hsk3Textbook, hsk3TextbookMeta, textbookLesson } from '@/data/content/hsk1Textbook'
import { curriculumStages } from '@/data/curriculum/stages'
import { findLesson } from '@/data/lessons/lessons'
import { vocabLibrary } from '@/features/vocabulary/library'
import { unitVocabulary } from '@/features/vocabulary/unitVocab'
import { createDefaultProfile, localProfileRepository } from '@/services/profile/profile'
import { NO_ANSWER_KEY, NO_TRANSLATION, resolveCards } from './content'
import { buildQuiz, createRng } from './quiz'

const stage3 = curriculumStages.find((s) => s.id === 'stage-3')!

describe('Giáo trình chuẩn HSK 3 data', () => {
  it('has 20 lessons of 4 texts; every line has Pinyin and no invented translation; text 4 of lessons 11–20 is a paragraph', () => {
    expect(hsk3Textbook.map((l) => l.lesson)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1))
    for (const l of hsk3Textbook) {
      expect(l.texts, `bài ${l.lesson}`).toHaveLength(4)
      expect(l.notes.length, `bài ${l.lesson}`).toBeGreaterThan(0)
      for (const t of l.texts) {
        expect(t.words.length, `bài ${l.lesson} bài khóa ${t.n}`).toBeGreaterThan(0)
        expect(t.lines.every((x) => x.speaker === null)).toBe(l.lesson >= 11 && t.n === 4)
        for (const line of t.lines) {
          expect(line.zh).toMatch(/\p{Script=Han}/u)
          expect(line.pinyin.trim()).not.toBe('')
          expect(line.vi).toBeNull()
        }
      }
    }
    expect(hsk3TextbookMeta.translation).toMatch(/không in bản dịch/)
    expect(hsk3TextbookMeta.missing).toMatch(/hsk3_appendix/)
  })
  it('HSK 3 lookups stay separate from HSK 1 and HSK 2', () => {
    expect(textbookLesson(1, 3)!.titleZh).toBe('周末你有什么打算？')
    expect(textbookLesson(20, 3)).toBeDefined()
    expect(textbookLesson(20, 2)).toBeUndefined()
    expect(findDialogueLine('周末你有什么打算？', 3)?.pinyin).toBe('Zhōumò nǐ yǒu shénme dǎsuàn?')
    expect(findDialogueLine('周末你有什么打算？', 2)).toBeNull()
  })
})

describe('Stage 3 textbook units', () => {
  it('s3-u1…u20 follow the textbook: new words, texts, notes and practice', () => {
    expect(stage3.units.map((u) => u.id)).toEqual(Array.from({ length: 20 }, (_, i) => `s3-u${i + 1}`))
    for (const u of stage3.units) {
      const n = u.order
      expect(u.termZh).toBe(textbookLesson(n, 3)!.titleZh)
      expect(u.lessonIds).toEqual((n === 20 ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5]).map((k) => `s3-u${n}-l${k}`))
      expect(findLesson(`s3-u${n}-l2`)!.steps[0]).toEqual({ type: 'cards', selector: { kind: 'hsk1Dialogue', lesson: n, book: 3 } })
      expect(findLesson(`s3-u${n}-l3`)!.steps[0]).toEqual({ type: 'cards', selector: { kind: 'hsk1Grammar', lesson: n, book: 3 } })
      // No translation is printed, so there is no sentence-meaning quiz.
      for (const k of [1, 2, 3]) for (const s of findLesson(`s3-u${n}-l${k}`)!.steps) if (s.type === 'quiz') expect(s.generator).not.toBe('dialogue-meaning')
    }
  })
  it('unit vocabulary holds every new word of the lesson with the book’s Pinyin and meaning', () => {
    for (const l of hsk3Textbook) {
      const unit = unitVocabulary(`s3-u${l.lesson}`)
      for (const w of l.texts.flatMap((t) => t.words)) {
        const entry = unit.find((v) => v.hanzi === w.hanzi && v.pinyin.replace(/\s/g, '') === w.pinyin.replace(/\s/g, ''))
        expect(entry, `bài ${l.lesson} ${w.hanzi}`).toBeDefined()
        expect(entry!.sources.some((s) => s.startsWith('GTC-'))).toBe(true)
      }
    }
    expect(vocabLibrary.find((v) => v.hanzi === '周末')).toMatchObject({ hsk3Lesson: 1, meaningVi: 'cuối tuần', sources: ['GTC-HSK3 tr.18', 'CC-CEDICT'] })
    // The measure word 张 zhāng gets its own entry; HSK 1's surname 张 Zhāng keeps its meaning.
    expect(vocabLibrary.find((v) => v.hanzi === '张' && v.pinyin === 'zhāng')).toMatchObject({ hsk3Lesson: 19, unitIds: ['s3-u19'] })
    expect(vocabLibrary.find((v) => v.hanzi === '张' && v.pinyin === 'Zhāng')?.unitIds).toEqual(['s1-u14'])
    // Printed forms with optional parts are kept as the book prints them.
    expect(vocabLibrary.find((v) => v.hanzi === '南(方)')).toMatchObject({ pinyin: 'nán(fāng)', hsk3Lesson: 1 })
  })
  it('cards cite the HSK 3 page, show a paragraph without speakers and say the book prints no translation', () => {
    const dialogue = resolveCards({ kind: 'hsk1Dialogue', lesson: 11, book: 3 })
    expect(dialogue.map((c) => c.id)).toEqual([1, 2, 3, 4].map((t) => `hsk3-11-text-${t}`))
    expect(dialogue[0]!.sources).toEqual(['GTC-HSK3 tr.107'])
    const paragraph = dialogue[3]!
    expect(paragraph.kind === 'dialogue' && paragraph.lines.every((x) => x.speaker === null && x.meaningVi === null)).toBe(true)
    expect(paragraph.kind === 'dialogue' && paragraph.footnote).toContain(NO_TRANSLATION)
    const notes = resolveCards({ kind: 'hsk1Grammar', lesson: 11, book: 3 })
    expect(notes.find((c) => c.id === 'hsk3-11-note-1')?.sources).toEqual(['GTC-HSK3 tr.109'])
    const practice = notes.find((c) => c.id === 'hsk3-11-note-1-practice')
    expect(practice?.kind === 'table' && practice.rows.map((r) => r[1])).toEqual(textbookLesson(11, 3)!.notes[0]!.practice!.items)
  })
  it('every quiz step yields questions from the same HSK 3 lesson', () => {
    for (const u of stage3.units)
      for (const id of u.lessonIds)
        for (const step of findLesson(id)!.steps) {
          if (step.type !== 'quiz') continue
          const qs = buildQuiz(step, createRng(5))
          expect(qs.length, `${id} ${step.generator}`).toBeGreaterThan(0)
          const texts = step.lesson ? textbookLesson(step.lesson, 3)!.texts : []
          const lines = texts.flatMap((t) => t.lines)
          for (const q of qs) {
            expect(new Set(q.options).size).toBe(q.options.length)
            const answer = q.options[q.answerIndex]!
            if (step.generator === 'dialogue-pinyin') expect(lines.some((l) => l.zh === q.promptZh && l.pinyin === answer)).toBe(true)
            if (step.generator === 'dialogue-listen') expect(lines.some((l) => l.zh === answer)).toBe(true)
            // Replies come from real exchanges only, never from a narrative paragraph.
            if (step.generator === 'dialogue-reply') expect(texts.some((t) => t.lines.some((l, i) => l.speaker && l.zh === q.promptZh && t.lines[i + 1]?.zh === answer))).toBe(true)
          }
        }
  })
})

describe('Stage 3 extra sections (khởi động, bài tập, chữ Hán, vận dụng, tục ngữ, văn hóa)', () => {
  it('every lesson has warm-up, the four exercises, characters, application and a proverb; culture after bài 5, 10, 15, 20', () => {
    for (const l of hsk3Textbook) {
      const kinds = l.sections.map((s) => s.kind)
      for (const k of ['warmup', 'exercise', 'hanzi', 'application', 'proverb'] as const) expect(kinds, `bài ${l.lesson}`).toContain(k)
      expect(kinds.includes('culture'), `bài ${l.lesson}`).toBe(l.lesson % 5 === 0)
      expect(l.sections.filter((s) => s.kind === 'exercise' && /^根据课文回答问题/.test(s.titleZh))[0]?.items).toHaveLength(6)
      // Pinyin is only kept where the book prints it: warm-up words and proverbs.
      for (const s of l.sections) if (s.kind !== 'warmup' && s.kind !== 'proverb') for (const it of s.items) expect(it.pinyin, `bài ${l.lesson} ${it.zh}`).toBeNull()
    }
    expect(textbookLesson(17, 3)!.sections.find((s) => s.kind === 'proverb')!.items[0]).toEqual({ zh: '早睡早起身体好', pinyin: 'Zǎo shuì zǎo qǐ shēntǐ hǎo', vi: null })
    expect(hsk3TextbookMeta.sections).toMatch(/271/)
  })
  it('l4 and l5 show the sections as self-practice cards with the cropped page pictures', () => {
    expect(findLesson('s3-u14-l4')!.steps).toEqual([{ type: 'cards', selector: { kind: 'hsk1Practice', lesson: 14, book: 3, kinds: ['warmup', 'exercise'] } }])
    expect(findLesson('s3-u15-l5')!.title).toMatch(/văn hóa/)
    expect(findLesson('s3-u16-l5')!.title).not.toMatch(/văn hóa/)
    const cards = resolveCards({ kind: 'hsk1Practice', lesson: 14, book: 3, kinds: ['warmup', 'exercise'] })
    expect(cards[0]).toMatchObject({ kind: 'rule', image: { src: 'textbook/hsk3/gtc-l14-1.jpg' }, sources: ['GTC-HSK3 tr.132'] })
    for (const c of cards) if (c.kind === 'rule' && c.id.includes('exercise')) expect(c.body).toContain(NO_ANSWER_KEY)
    const l5 = resolveCards({ kind: 'hsk1Practice', lesson: 20, book: 3, kinds: ['hanzi', 'application', 'proverb', 'culture'] })
    expect(l5.map((c) => ('title' in c ? c.title : '')).filter((t) => /^Tục ngữ/.test(t))).toEqual(['Tục ngữ · 车到山前必有路 — Xe đến trước núi ắt có đường'])
    expect(l5.some((c) => c.kind === 'rule' && c.title.startsWith('Văn hóa') && c.sources[0] === 'GTC-HSK3 tr.193')).toBe(true)
  })
})

describe('Stage 3 textbook lesson player', () => {
  it('plays the text lesson of HSK 3 bài 11 to the end and records it', async () => {
    const user = userEvent.setup()
    localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
    render(
      <LearnerDataProvider>
        <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: ['/bai-hoc/s3-u11-l2'] })} />
      </LearnerDataProvider>,
    )
    await user.click(await screen.findByRole('button', { name: 'Bắt đầu' }))
    const dialogue = screen.getByRole('list', { name: /Bài khóa 1 · Trong lớp học/ })
    expect(within(dialogue).getByText('我先走了。')).toBeInTheDocument()
    expect(within(dialogue).getAllByText('小明').length).toBeGreaterThan(0)
    expect(screen.getByText(new RegExp(NO_TRANSLATION))).toBeInTheDocument()
    expect(screen.getByText(/Nguồn: Giáo trình chuẩn HSK 3, tr\.107/)).toBeInTheDocument()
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
    expect(progress.completedLessonIds).toContain('s3-u11-l2')
  }, 15_000)
})
