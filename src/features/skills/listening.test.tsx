import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { textbookOf } from '@/data/content/hsk1Textbook'
import { createRng } from '@/features/lessons/quizCore'
import { createDefaultProfile, localProfileRepository } from '@/services/profile/profile'
import { bookRecordings, dictationLines, lineOrderQuestions, wordListenQuestions, wordMeaningListenQuestions } from './listening'
import { BOOKS } from './textbookSkills'

function renderAt(path: string) {
  localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
  render(
    <LearnerDataProvider>
      <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: [path] })} />
    </LearnerDataProvider>,
  )
}

describe('listening exercises', () => {
  it('every lesson of every book gives word, meaning and order questions taken from its own words and lines', () => {
    for (const { book } of BOOKS)
      for (const l of textbookOf(book)) {
        const words = l.texts.flatMap((t) => t.words)
        const tag = `HSK${book} bài ${l.lesson}`
        const w = wordListenQuestions(book, l.lesson, createRng(1))
        expect(w.length, tag).toBeGreaterThan(0)
        for (const q of w) {
          const word = words.find((x) => x.hanzi === q.audio)!
          expect(q.options[q.answerIndex]).toBe(word.hanzi)
          // No option sounds the same as the answer.
          expect(q.options.filter((o, i) => i !== q.answerIndex && words.find((x) => x.hanzi === o)?.pinyin === word.pinyin)).toEqual([])
        }
        for (const q of wordMeaningListenQuestions(book, l.lesson, createRng(1))) {
          const meanings = words.filter((x) => x.hanzi === q.audio).map((x) => x.vi)
          expect(meanings).toContain(q.options[q.answerIndex])
          // A word listed twice (two uses) never has its other meaning as a wrong option.
          expect(q.options.filter((o, i) => i !== q.answerIndex && meanings.includes(o))).toEqual([])
        }
        const lines = l.texts.flatMap((t) => t.lines.map((x) => x.zh)).join('\u0001')
        for (const q of lineOrderQuestions(book, l.lesson)) {
          expect(q.kind).toBe('order')
          expect(q.audio).toBe(q.options.join(''))
          expect(lines).toContain(q.options.join('\u0001'))
        }
        expect(dictationLines(book, l.lesson).length).toBe(l.texts.reduce((n, t) => n + t.lines.length, 0))
      }
    expect(bookRecordings(4, 1).length).toBeGreaterThan(0)
    expect(bookRecordings(1, 1)).toEqual([])
  })
})

describe('Nghe page', () => {
  it('dictation scores a typed answer and finishes with an average', async () => {
    renderAt('/hoc-tap/listening?sach=1&bai=1')
    await userEvent.click(await screen.findByRole('button', { name: 'Nghe viết lại' }))
    const lines = dictationLines(1, 1)
    for (let i = 0; i < lines.length; i++) {
      const box = screen.getByPlaceholderText('Gõ câu bạn nghe được…')
      if (i === 0) await userEvent.type(box, lines[0]!.pinyin.normalize('NFD').replace(/[\u0300-\u036f]/g, ''))
      else await userEvent.type(box, 'x')
      await userEvent.click(screen.getByRole('button', { name: 'Chấm điểm' }))
      if (i === 0) expect(screen.getByText('100')).toBeInTheDocument()
      await userEvent.click(screen.getByRole('button', { name: i === lines.length - 1 ? /Xem kết quả/ : /Câu tiếp/ }))
    }
    expect(screen.getByText('Hoàn thành nghe viết')).toBeInTheDocument()
    expect(screen.getByText(/1\/\d+ câu đạt từ 70 điểm/)).toBeInTheDocument()
  })

  it('shows the book recordings tab only for HSK 4, with the text hidden until asked', async () => {
    renderAt('/hoc-tap/listening?sach=4&bai=1')
    await userEvent.click(await screen.findByRole('button', { name: 'File nghe của sách' }))
    const first = textbookOf(4)[0]!.texts[0]!.lines[0]!.zh
    expect(screen.queryByText(first)).not.toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: 'Nghe xong, hiện lời' })[0]!)
    expect(screen.getByText(first)).toBeInTheDocument()
  })

  it('has no book-recording tab for HSK 1', async () => {
    renderAt('/hoc-tap/listening?sach=1&bai=2')
    expect(await screen.findByRole('button', { name: 'Trắc nghiệm nghe' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'File nghe của sách' })).not.toBeInTheDocument()
  })
})
