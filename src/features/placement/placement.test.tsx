import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { createRng } from '@/features/lessons/quiz'
import { createDefaultProfile, localProfileRepository } from '@/services/profile/profile'
import { buildPlacement, PLACEMENT_SECTIONS, scorePlacement } from './placement'

const stored = () => JSON.parse(window.localStorage.getItem('bloomingo.progress.v1') ?? '{}')

describe('placement logic', () => {
  const qs = buildPlacement(createRng(3))
  it('builds 6 questions per foundation module from the existing generators', () => {
    for (const s of PLACEMENT_SECTIONS) expect(qs.filter((q) => q.section === s.id)).toHaveLength(6)
    expect(new Set(qs.map((q) => q.question.id)).size).toBe(qs.length)
  })
  it('recommends the first lesson of the first module not passed; null when all pass', () => {
    const all = Object.fromEntries(qs.map((q) => [q.question.id, q.question.answerIndex]))
    expect(scorePlacement(qs, all).recommendedLessonId).toBeNull()
    const tonesWrong = Object.fromEntries(qs.map((q) => [q.question.id, q.section === 'tones' ? (q.question.answerIndex + 1) % q.question.options.length : q.question.answerIndex]))
    const r = scorePlacement(qs, tonesWrong)
    expect(r.recommendedLessonId).toBe('s0-u4-l1')
    expect(r.scores.tones).toEqual({ correct: 0, total: 6 })
    expect(scorePlacement(qs, {}).recommendedLessonId).toBe('s0-u2-l1')
  })
})

describe('placement page', () => {
  it('runs 24 questions, saves the result and links the suggested lesson without completing lessons', async () => {
    const user = userEvent.setup()
    localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
    render(
      <LearnerDataProvider>
        <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: ['/hoc-tap/xep-lop'] })} />
      </LearnerDataProvider>,
    )
    await user.click(await screen.findByRole('button', { name: 'Bắt đầu kiểm tra' }))
    for (let i = 0; i < 24; i++) {
      await user.click(within(screen.getByRole('group')).getAllByRole('button')[0]!)
      await user.click(screen.getByRole('button', { name: i === 23 ? 'Xem kết quả' : 'Tiếp tục' }))
    }
    expect(screen.getByRole('heading', { name: 'Kết quả xếp lớp' })).toBeInTheDocument()
    const p = stored()
    expect(Object.keys(p.placement.scores).sort()).toEqual(['hanzi', 'numbers', 'pinyin', 'tones'])
    expect(p.completedLessonIds).toEqual([])
    expect(p.xp).toBe(0)
    if (p.placement.recommendedLessonId) expect(screen.getByRole('link', { name: /Bắt đầu bài gợi ý/ })).toHaveAttribute('href', `/bai-hoc/${p.placement.recommendedLessonId}`)
  })
})
