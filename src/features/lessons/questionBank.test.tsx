import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { lessons } from '@/data/lessons/lessons'
import { buildQuiz, createRng, topicReview, type Question } from './quiz'
import { BANK_GENERATORS, LISTEN_GENERATORS, REVIEW_TOPICS } from './quizBank'
import { QuestionView } from './QuestionView'

describe('question bank', () => {
  it('has hundreds of new questions, all valid', () => {
    let n = 0
    for (const g of BANK_GENERATORS) {
      const qs = buildQuiz({ type: 'quiz', generator: g, count: 10, from: 0, to: 99 }, createRng(1))
      expect(qs.length, g).toBeGreaterThan(0)
      n += buildQuiz({ type: 'quiz', generator: g, count: 10 ** 6 as never, from: 0, to: 99 }, createRng(1)).length
      for (const q of qs) {
        if (q.kind === 'match') expect(q.pairs!.length).toBeGreaterThanOrEqual(4)
        else if (q.kind === 'order') expect(q.options.length).toBeGreaterThanOrEqual(2)
        else expect(q.options[q.answerIndex]).toBeDefined()
        expect(q.explanation.length).toBeGreaterThan(5)
      }
    }
    expect(n).toBeGreaterThan(500)
  })
  it('listening generators attach the Chinese text to play', () => {
    for (const g of Object.values(LISTEN_GENERATORS)) for (const q of buildQuiz({ type: 'quiz', generator: g, count: 5 }, createRng(2))) expect(q.audio).toMatch(/\p{Script=Han}/u)
  })
  it('topic reviews mix types (no type twice in a row) and every topic has a review lesson', () => {
    for (const t of REVIEW_TOPICS)
      for (const seed of [1, 2, 3]) {
        const g = topicReview(t, 10, createRng(seed)).map((q) => q.id.replace(/-.*$/, '').replace(/^x?ia[sn]$/, 'asp'))
        expect(g.length).toBe(10)
        expect(g.filter((x, i) => i > 0 && x === g[i - 1]).length, `${t} ${g.join(',')}`).toBe(0)
        expect(new Set(g).size).toBeGreaterThanOrEqual(4)
      }
    const reviewTopics = lessons.flatMap((l) => l.steps.filter((s) => s.type === 'quiz' && s.generator === 'topic-review').map((s) => (s.type === 'quiz' ? s.topic : '')))
    expect(new Set(reviewTopics)).toEqual(new Set(REVIEW_TOPICS))
  })
})

describe('order and match questions', () => {
  it('order: tapping the items in order is correct, and the right order is explained', async () => {
    const user = userEvent.setup()
    const q: Question = { id: 'o1', prompt: 'Sắp xếp', options: ['一', '二', '三'], answerIndex: 1, explanation: '一 < 二 < 三', kind: 'order' }
    let got: number | undefined
    const { rerender } = render(<QuestionView question={q} answered={undefined} onAnswer={(i) => (got = i)} />)
    const tiles = within(screen.getByRole('group', { name: 'Thẻ cần sắp xếp' }))
    for (const t of q.options) await user.click(tiles.getByRole('button', { name: t }))
    await user.click(screen.getByRole('button', { name: 'Kiểm tra' }))
    expect(got).toBe(1)
    rerender(<QuestionView question={q} answered={got} onAnswer={() => {}} />)
    expect(screen.getByText('Chính xác!')).toBeInTheDocument()
  })
  it('match: a wrong attempt makes the question count as wrong', async () => {
    const user = userEvent.setup()
    const q: Question = { id: 'm1', prompt: 'Nối', options: ['1', '2'], answerIndex: 1, explanation: 'x', kind: 'match', pairs: [['1', '一'], ['2', '二']] }
    let got: number | undefined
    render(<QuestionView question={q} answered={undefined} onAnswer={(i) => (got = i)} />)
    const left = within(screen.getByRole('list', { name: 'Cột trái' }))
    const right = within(screen.getByRole('list', { name: 'Cột phải' }))
    await user.click(left.getByRole('button', { name: '1' }))
    await user.click(right.getByRole('button', { name: '二' }))
    await user.click(right.getByRole('button', { name: '一' }))
    await user.click(left.getByRole('button', { name: '2' }))
    await user.click(right.getByRole('button', { name: '二' }))
    expect(got).toBe(0)
  })
})
