import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { findDialogueLine, hsk1Textbook, textbookLesson } from '@/data/content/hsk1Textbook'
import { curriculumStages } from '@/data/curriculum/stages'
import { findLesson } from '@/data/lessons/lessons'
import { hsk1LessonVocab } from '@/features/vocabulary/library'
import { unitVocabulary } from '@/features/vocabulary/unitVocab'
import { createDefaultProfile, localProfileRepository } from '@/services/profile/profile'
import { resolveCards } from './content'
import { buildQuiz, createRng } from './quiz'

const stage1 = curriculumStages.find((s) => s.id === 'stage-1')!

describe('Giáo trình chuẩn HSK 1 data', () => {
  it('has 15 lessons, each with dialogues whose lines all carry Pinyin and a Vietnamese meaning', () => {
    expect(hsk1Textbook.map((l) => l.lesson)).toEqual(Array.from({ length: 15 }, (_, i) => i + 1))
    for (const l of hsk1Textbook) {
      expect(l.texts.length, `bài ${l.lesson}`).toBeGreaterThan(0)
      for (const line of l.texts.flatMap((t) => t.lines)) {
        expect(line.zh).toMatch(/\p{Script=Han}/u)
        expect(line.pinyin.trim()).not.toBe('')
        expect(line.vi!.trim()).not.toBe('')
      }
    }
  })
  it('every lesson has phonetics, characters and classroom (1–2) or application sections with sourced pages; culture pages are present', () => {
    for (const l of hsk1Textbook) {
      const kinds = new Set(l.sections.map((s) => s.kind))
      for (const k of ['phonetics', 'hanzi', l.lesson <= 2 ? 'classroom' : 'application'] as const) expect(kinds.has(k), `bài ${l.lesson} ${k}`).toBe(true)
      for (const s of l.sections) expect(s.page).toBeGreaterThanOrEqual(l.bookPage)
    }
    expect(hsk1Textbook.filter((l) => l.sections.some((s) => s.kind === 'culture')).map((l) => l.lesson)).toEqual([5, 10, 15])
    expect(hsk1Textbook.filter((l) => l.questions.length).map((l) => l.questionsKind)).toEqual([...Array(5).fill('personal'), ...Array(7).fill('comprehension')])
  })
  it('records the missing scan pages and the corrected misprint instead of hiding them', () => {
    expect(textbookLesson(5)!.missing).toMatch(/44–45/)
    const q = textbookLesson(7)!.questions.find((x) => x.correction)
    expect(q?.pinyin).toContain('qù')
    expect(q?.correction).toMatch(/qǔ/)
  })
})

describe('Stage 1 curriculum', () => {
  it('has one unit per textbook lesson: vocabulary, dialogue, notes (where the book has them) and a practice lesson', () => {
    expect(stage1.units).toHaveLength(15)
    for (const u of stage1.units) {
      const n = u.order
      expect(u.termZh).toBe(textbookLesson(n)!.titleZh)
      expect(u.lessonIds.slice(0, 2)).toEqual([`s1-u${n}-l1`, `s1-u${n}-l2`])
      expect(u.lessonIds.length).toBe(n === 1 || n === 2 ? 3 : 4)
      expect(findLesson(u.lessonIds.at(-1)!)!.steps).toEqual([{ type: 'cards', selector: { kind: 'hsk1Practice', lesson: n } }])
    }
  })
  it('unit vocabulary is exactly the textbook word list of the lesson (plus words the cards show)', () => {
    for (let n = 1; n <= 15; n++) {
      const words = unitVocabulary(`s1-u${n}`).map((v) => v.hanzi)
      expect(words).toEqual(expect.arrayContaining(hsk1LessonVocab(n).map((v) => v.hanzi)))
    }
  })
  it('dialogue cards show every line in order; note examples borrow Pinyin only from identical dialogue lines', () => {
    const cards = resolveCards({ kind: 'hsk1Dialogue', lesson: 13 })
    const first = cards[0]!
    expect(first.kind === 'dialogue' && first.lines.map((l) => l.hanzi)).toEqual(textbookLesson(13)!.texts[0]!.lines.map((l) => l.zh))
    const notes = resolveCards({ kind: 'hsk1Grammar', lesson: 13 })
    for (const c of notes)
      if (c.kind === 'rule')
        for (const e of c.examples) if (e.note?.startsWith('Người nói')) expect(e.pinyin).toBe(findDialogueLine(e.hanzi)?.pinyin ?? null)
    expect(notes.some((c) => c.kind === 'dialogue' && c.id === 'hsk1-13-questions')).toBe(true)
    expect(resolveCards({ kind: 'hsk1Grammar', lesson: 5 })[0]).toMatchObject({ kind: 'rule', id: 'hsk1-5-missing' })
    expect(resolveCards({ kind: 'hsk1Grammar', lesson: 6 }).find((c) => c.id === 'hsk1-6-questions')).toMatchObject({ title: 'Trả lời câu hỏi theo thực tế của bạn' })
  })
  it('practice cards show every section; exercises and activities say the book has no answer key', () => {
    for (let n = 1; n <= 15; n++) {
      const cards = resolveCards({ kind: 'hsk1Practice', lesson: n })
      const sections = textbookLesson(n)!.sections
      for (const [i, s] of sections.entries()) {
        const own = cards.filter((c) => c.id === `hsk1-${n}-${s.kind}-${i + 1}` || c.id.startsWith(`hsk1-${n}-${s.kind}-${i + 1}-table`))
        expect(own.length, `bài ${n} ${s.titleZh}`).toBe((s.bodyVi || s.bodyZh || s.items.length || s.kind === 'exercise' || s.kind === 'application' ? 1 : 0) + s.tables.length)
        for (const c of own) expect(c.sources).toEqual([`GTC-HSK1 tr.${s.page}`])
        const rule = own.find((c) => c.kind === 'rule')
        if (s.kind === 'exercise' || s.kind === 'application') expect(rule?.kind === 'rule' && rule.body).toMatch(/Sách không in đáp án/)
        if (rule?.kind === 'rule') expect(rule.examples.map((e) => e.pinyin)).toEqual(s.items.map((it) => it.pinyin))
      }
    }
  })
  it('every Stage 1 quiz step yields questions whose answers are textbook data with unique options', () => {
    for (const u of stage1.units)
      for (const id of u.lessonIds)
        for (const step of findLesson(id)!.steps) {
          if (step.type !== 'quiz') continue
          const qs = buildQuiz(step, createRng(7))
          expect(qs.length, `${id} ${step.generator}`).toBeGreaterThan(0)
          const lines = step.lesson ? textbookLesson(step.lesson)!.texts.flatMap((t) => t.lines) : []
          for (const q of qs) {
            expect(new Set(q.options).size).toBe(q.options.length)
            const answer = q.options[q.answerIndex]!
            if (step.generator === 'dialogue-meaning') expect(lines.some((l) => l.zh === q.promptZh && l.vi === answer)).toBe(true)
            if (step.generator === 'dialogue-pinyin') expect(lines.some((l) => l.zh === q.promptZh && l.pinyin === answer)).toBe(true)
            if (step.generator === 'dialogue-listen') expect(q.audio).toBe(answer)
            if (step.generator === 'dialogue-reply') {
              const texts = textbookLesson(step.lesson!)!.texts
              expect(texts.some((t) => t.lines.some((l, i) => l.zh === q.promptZh && t.lines[i + 1]?.zh === answer))).toBe(true)
            }
          }
        }
  })
})

describe('Stage 1 lesson player', () => {
  it('plays the dialogue lesson of unit 13 to the end and records it', async () => {
    const user = userEvent.setup()
    localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
    render(
      <LearnerDataProvider>
        <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: ['/bai-hoc/s1-u13-l2'] })} />
      </LearnerDataProvider>,
    )
    await user.click(await screen.findByRole('button', { name: 'Bắt đầu' }))
    const dialogue = screen.getByRole('list', { name: /Bài khóa 1 · Gọi điện thoại/ })
    expect(within(dialogue).getByText('喂，你在做什么呢？')).toBeInTheDocument()
    expect(within(dialogue).getByText('Wèi, nǐ zài zuò shénme ne?')).toBeInTheDocument()
    expect(screen.getByText(/Nguồn: Giáo trình chuẩn HSK 1, tr\.110/)).toBeInTheDocument()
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
    expect(progress.completedLessonIds).toContain('s1-u13-l2')
  })

  it('plays the ungraded practice lesson of unit 10 (cards only, culture page included) to the end', async () => {
    const user = userEvent.setup()
    window.localStorage.clear()
    localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
    render(
      <LearnerDataProvider>
        <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: ['/bai-hoc/s1-u10-l4'] })} />
      </LearnerDataProvider>,
    )
    await user.click(await screen.findByRole('button', { name: 'Bắt đầu' }))
    let sawNoKey = false
    let sawCulture = false
    for (let guard = 0; guard < 40; guard++) {
      expect(screen.queryByRole('group')).toBeNull()
      if (screen.queryByText(/Sách không in đáp án/)) sawNoKey = true
      if (screen.queryByText(/Văn hóa · 中国人姓名的特点/)) sawCulture = true
      const finish = screen.queryByRole('button', { name: /Hoàn thành/ })
      if (finish) {
        await user.click(finish)
        break
      }
      await user.click(screen.getByRole('button', { name: /Tiếp tục/ }))
    }
    expect(sawNoKey && sawCulture).toBe(true)
    const progress = JSON.parse(window.localStorage.getItem('bloomingo.progress.v1') ?? '{}')
    expect(progress.completedLessonIds).toContain('s1-u10-l4')
  })
})
