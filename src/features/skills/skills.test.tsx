import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { textbookLesson, textbookOf } from '@/data/content/hsk1Textbook'
import { findLearnModule } from '@/data/learn/modules'
import { buildQuiz, createRng } from '@/features/lessons/quiz'
import { createDefaultProfile, localProfileRepository } from '@/services/profile/profile'
import { BOOKS, grammarCards, grammarNotes, lessonsWithoutNotes, searchGrammar, writingCharacters } from './textbookSkills'

const lessons = BOOKS.flatMap(({ book }) => textbookOf(book).map((l) => ({ book, l })))

function renderAt(path: string) {
  localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
  render(
    <LearnerDataProvider>
      <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: [path] })} />
    </LearnerDataProvider>,
  )
}

describe('skill modules data', () => {
  it('Đọc, Viết and Ngữ pháp are open; Nghe and Nói stay coming-soon', () => {
    for (const id of ['reading', 'writing', 'grammar']) expect(findLearnModule(id)?.status).toBe('available')
    for (const id of ['listening', 'speaking']) expect(findLearnModule(id)?.status).toBe('coming-soon')
  })

  it('every textbook lesson yields reading-comprehension questions from its own dialogues', () => {
    for (const { book, l } of lessons) {
      const zh = new Set(l.texts.flatMap((t) => t.lines.map((x) => x.zh)))
      // HSK 3 and HSK 4 print no translation of their dialogues: listening replaces meaning there.
      const first = book >= 3 ? ('dialogue-listen' as const) : ('dialogue-meaning' as const)
      expect(buildQuiz({ type: 'quiz', generator: 'dialogue-meaning', count: 5, lesson: l.lesson, book }, createRng(3)).length > 0).toBe(book < 3)
      for (const generator of [first, 'dialogue-reply', 'dialogue-pinyin'] as const) {
        const qs = buildQuiz({ type: 'quiz', generator, count: 5, lesson: l.lesson, book }, createRng(3))
        expect(qs.length, `HSK${book} bài ${l.lesson} ${generator}`).toBeGreaterThan(0)
        for (const q of qs) expect(zh.has(q.promptZh ?? q.audio!)).toBe(true)
      }
    }
  })

  it('writing characters cover every new-word character and never show a reading the word does not use', () => {
    for (const { book, l } of lessons) {
      const words = l.texts.flatMap((t) => t.words)
      const chars = writingCharacters(book, l.lesson)
      const expected = new Set(words.flatMap((w) => [...w.hanzi]).filter((c) => /\p{Script=Han}/u.test(c)))
      expect(new Set(chars.map((c) => c.hanzi))).toEqual(expected)
      for (const c of chars) {
        const using = words.filter((w) => w.hanzi.includes(c.hanzi))
        if (c.pinyin) expect(using.some((w) => w.pinyin.toLowerCase().replace(/[\s']/g, '').includes(c.pinyin.toLowerCase())), `${c.hanzi} ${c.pinyin}`).toBe(true)
        else expect(c.meanings.some((m) => m.startsWith('Trong từ ')), c.hanzi).toBe(true)
      }
    }
    // A polyphonic character takes the reading of the lesson it is taught in.
    expect(writingCharacters(2, 4).find((c) => c.hanzi === '长')?.pinyin).toBe('cháng')
    expect(writingCharacters(2, 13).find((c) => c.hanzi === '长')?.pinyin).toBe('zhǎng')
  })

  it('grammar index holds every note of both books; search and cards match the lesson', () => {
    const total = lessons.reduce((n, { l }) => n + l.notes.length, 0)
    expect(grammarNotes).toHaveLength(total)
    for (const n of grammarNotes) {
      expect(searchGrammar(n.titleZh, 'all')).toContainEqual(n)
      const cards = grammarCards(n)
      expect(cards[0]).toMatchObject({ kind: 'rule', id: n.id })
    }
    expect(searchGrammar('', 2).every((n) => n.book === 2)).toBe(true)
    expect(searchGrammar('khong-co-trong-sach-xyz', 'all')).toEqual([])
    expect(lessonsWithoutNotes).toContainEqual(expect.objectContaining({ book: 1, lesson: 5 }))
  })
})

describe('skill module pages', () => {
  it('Đọc shows the chosen dialogue, hides the translation on request and offers comprehension practice', async () => {
    const user = userEvent.setup()
    renderAt('/hoc-tap/reading?sach=2&bai=11')
    const line = textbookLesson(11, 2)!.texts[0]!.lines[0]!
    expect(await screen.findByText(line.zh)).toBeInTheDocument()
    expect(screen.getByText(line.vi!)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Ẩn bản dịch' }))
    expect(screen.queryByText(line.vi!)).not.toBeInTheDocument()
    expect(screen.getByText(line.zh)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Luyện đọc hiểu' }))
    expect(screen.getByText('Hiểu nghĩa câu')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Mở bài học trên lộ trình/ })).toHaveAttribute('href', '/bai-hoc/s2-u11-l2')
  })

  it('Ngữ pháp lists notes, filters by search and opens a note with its source', async () => {
    const user = userEvent.setup()
    renderAt('/hoc-tap/grammar')
    const list = await screen.findByRole('list', { name: 'Danh sách điểm ngữ pháp' })
    expect(within(list).getAllByRole('button')).toHaveLength(grammarNotes.length)
    const target = grammarNotes.find((n) => n.book === 2)!
    await user.type(screen.getByRole('searchbox', { name: 'Tìm điểm ngữ pháp' }), target.titleVi)
    await user.click(within(screen.getByRole('list', { name: 'Danh sách điểm ngữ pháp' })).getAllByRole('button')[0]!)
    expect(screen.getAllByText(new RegExp(target.titleVi.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/Nguồn: Giáo trình chuẩn HSK 2/).length).toBeGreaterThan(0)
    expect(screen.getByText(/HSK 1 · Bài 5: chưa có chú thích/)).toBeInTheDocument()
  })

  it('Viết lists the lesson characters and starts a writing session', async () => {
    const user = userEvent.setup()
    renderAt('/hoc-tap/writing?sach=1&bai=1')
    const chars = writingCharacters(1, 1)
    const list = await screen.findByRole('list', { name: 'Các chữ sẽ luyện viết' })
    expect(within(list).getAllByRole('listitem')).toHaveLength(chars.length)
    await user.click(screen.getByRole('button', { name: `Bắt đầu luyện viết (${chars.length} chữ)` }))
    expect(screen.getByText(`Chữ 1/${chars.length}`)).toBeInTheDocument()
  })
})
