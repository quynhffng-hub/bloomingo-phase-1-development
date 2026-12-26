import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { createDefaultProfile, localProfileRepository } from '@/services/profile/profile'

function load(path = '/hoc-tap/pinyin') {
  localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] })
  render(
    <LearnerDataProvider>
      <RouterProvider router={router} />
    </LearnerDataProvider>,
  )
  return router
}

describe('Pinyin Studio', () => {
  it('lists the Pinyin lessons and switches tabs (mouse and keyboard), keeping the tab in the URL', async () => {
    const user = userEvent.setup()
    const router = load()
    expect(await screen.findByRole('heading', { level: 1, name: 'Pinyin Studio' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Thanh mẫu nhóm 1–2/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Biến điệu: thanh 3/ })).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: /Thanh điệu/ }))
    expect(router.state.location.search).toBe('?tab=thanh-dieu')
    expect(screen.getByText('Thanh 3 (âm khúc)')).toBeInTheDocument()

    await user.keyboard('{ArrowRight}')
    expect(router.state.location.search).toBe('?tab=quy-tac')
    expect(screen.getByRole('tab', { name: /Quy tắc viết/ })).toHaveAttribute('aria-selected', 'true')
  })

  it('shows initial details from the data and jumps to the aspiration pair', async () => {
    const user = userEvent.setup()
    load('/hoc-tap/pinyin?tab=thanh-mau')
    const detail = await screen.findByRole('region', { name: 'Chi tiết thanh mẫu b' })
    expect(within(detail).getByText('Không bật hơi')).toBeInTheDocument()
    expect(within(detail).getByText('八')).toBeInTheDocument()

    await user.click(within(detail).getByRole('button', { name: 'p' }))
    const p = screen.getByRole('region', { name: 'Chi tiết thanh mẫu p' })
    expect(within(p).getByText('Bật hơi')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'x', pressed: false }))
    const x = screen.getByRole('region', { name: 'Chi tiết thanh mẫu x' })
    expect(within(x).getByText('Nhóm 6')).toBeInTheDocument() // flagged group name is not shown
  })

  it('runs a full tone-identification practice and records it as a practice session (no XP, no lessons)', async () => {
    const user = userEvent.setup()
    load('/hoc-tap/pinyin?tab=luyen-tap')
    await user.click(await screen.findByRole('button', { name: /Nhận biết thanh điệu/ }))
    for (let i = 0; i < 10; i++) {
      const group = screen.getByRole('group')
      await user.click(within(group).getAllByRole('button')[0]!)
      await user.click(screen.getByRole('button', { name: i === 9 ? 'Xem kết quả' : 'Tiếp tục' }))
    }
    expect(screen.getByText(/Kết quả: \d+\/10/)).toBeInTheDocument()
    const stored = JSON.parse(window.localStorage.getItem('bloomingo.progress.v1') ?? '{}')
    expect(stored.practice.pinyin.sessions).toBe(1)
    expect(stored.xp).toBe(0)
    expect(stored.completedLessonIds).toEqual([])
    expect(screen.getByText(/Luyện tập: 1 lượt/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Chọn bài luyện khác' }))
    expect(screen.getByRole('button', { name: /Ôn tập tổng hợp/ })).toBeInTheDocument()
  })
})
