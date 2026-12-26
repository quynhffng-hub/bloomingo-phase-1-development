import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { createRng } from '@/features/lessons/quiz'
import { vocabLibrary } from '@/features/vocabulary/library'
import { createDefaultProfile, localProfileRepository } from '@/services/profile/profile'
import { buildRound, PAIRS } from './matchGame'

function load(path: string, learned: string[]) {
  localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
  window.localStorage.setItem('bloomingo.progress.v1', JSON.stringify({ version: 2, completedLessonIds: [], xp: 0, learnedWordIds: learned, lessonResults: {}, practice: {} }))
  render(
    <LearnerDataProvider>
      <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: [path] })} />
    </LearnerDataProvider>,
  )
}
const words = vocabLibrary.filter((v) => v.category === 'word')

describe('Character Match', () => {
  it('builds unambiguous rounds (distinct answers) or none when the pool is too small', () => {
    const r = buildRound(words, 'meaning', createRng(1))!
    expect(r.left).toHaveLength(PAIRS)
    expect(new Set(r.left.map((v) => v.meaningVi)).size).toBe(PAIRS)
    expect([...r.right].sort((a, b) => a.id.localeCompare(b.id))).toEqual([...r.left].sort((a, b) => a.id.localeCompare(b.id)))
    expect(buildRound(words.slice(0, 3), 'meaning', createRng(1))).toBeNull()
  })

  it('is playable from the games page; asks for learned items first', async () => {
    const user = userEvent.setup()
    load('/tro-choi', [])
    const card = (await screen.findByRole('heading', { name: 'Character Match' })).closest('article')!
    await user.click(within(card).getByRole('link', { name: /Chơi ngay/ }))
    expect(await screen.findByText(/Cần ít nhất 6 mục đã nhớ/)).toBeInTheDocument()
  })

  it('matches all pairs (one mistake) and records a practice session without XP', async () => {
    const user = userEvent.setup()
    load('/tro-choi/character-match', words.map((v) => v.id))
    await user.click(await screen.findByRole('button', { name: 'Chữ Hán – nghĩa' }))
    const left = within(screen.getByRole('list', { name: 'Chữ Hán' }))
    const right = () => within(screen.getByRole('list', { name: 'Nghĩa' }))
    let first = true
    for (const btn of left.getAllByRole('button')) {
      const hanzi = btn.textContent!
      const v = words.find((w) => w.hanzi === hanzi)!
      await user.click(btn)
      if (first) {
        const wrongBtn = right().getAllByRole('button').find((b) => b.textContent !== v.meaningVi && !(b as HTMLButtonElement).disabled)!
        await user.click(wrongBtn)
        first = false
      }
      await user.click(right().getByRole('button', { name: v.meaningVi }))
    }
    expect(screen.getByText('Hoàn thành!')).toBeInTheDocument()
    expect(screen.getByText(/1 lần ghép sai/)).toBeInTheDocument()
    const p = JSON.parse(window.localStorage.getItem('bloomingo.progress.v1')!)
    expect(p.practice.games).toMatchObject({ sessions: 1, lastScore: 6 / 7 })
    expect(p.xp).toBe(0)
  })
})
