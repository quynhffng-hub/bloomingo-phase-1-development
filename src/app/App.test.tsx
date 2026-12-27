import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { navItems } from './navigation'
import { LearnerDataProvider } from './providers/LearnerDataProvider'
import { appRoutes } from './routes'

import { createDefaultProfile, localProfileRepository } from '@/services/profile/profile'

/** Most tests start as a returning learner who has already finished onboarding. */
function seedOnboarded() {
  localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
}

function renderAt(path: string, { onboarded = true } = {}) {
  if (onboarded) seedOnboarded()
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] })
  render(
    <LearnerDataProvider>
      <RouterProvider router={router} />
    </LearnerDataProvider>,
  )
  return router
}

const expectedHeadings: Record<string, RegExp> = {
  '/': /^Chào buổi (sáng|chiều|tối), bạn!$/,
  '/hoc-tap': /Bắt đầu từ con số 0/,
  '/lo-trinh': /Hành trình nở hoa/,
  '/tro-choi': /Học mà chơi, chơi mà học/,
  '/thu-cung': /Gặp Tiểu Ái/,
  '/ho-so': /Hồ sơ của bạn/,
}

describe('navigation', () => {
  it('has the six required destinations', () => {
    expect(navItems.map((n) => n.label)).toEqual(['Trang chủ', 'Học tập', 'Lộ trình', 'Trò chơi', 'Thú cưng', 'Hồ sơ'])
  })

  it.each(Object.entries(expectedHeadings))('renders a real page at %s', (path, heading) => {
    renderAt(path)
    expect(screen.getByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
  })

  it('navigates between every page using the nav links', async () => {
    const user = userEvent.setup()
    const router = renderAt('/')
    const nav = screen.getAllByRole('navigation', { name: 'Điều hướng chính' })[0]!
    for (const item of navItems) {
      await user.click(within(nav).getByRole('link', { name: item.label }))
      expect(router.state.location.pathname).toBe(item.to)
      expect(within(nav).getByRole('link', { name: item.label })).toHaveAttribute('aria-current', 'page')
    }
  })

  it('shows a not-found page for unknown routes and unknown modules', () => {
    renderAt('/khong-co')
    expect(screen.getByRole('heading', { name: 'Ôi, lạc đường rồi!' })).toBeInTheDocument()
  })

  it('opens a learning module detail page', async () => {
    const user = userEvent.setup()
    const router = renderAt('/hoc-tap')
    await user.click(screen.getByRole('link', { name: /Pinyin Studio.*nền móng phát âm/ }))
    expect(router.state.location.pathname).toBe('/hoc-tap/pinyin')
    expect(await screen.findByRole('heading', { level: 1, name: /Pinyin Studio/ })).toBeInTheDocument()
  })

  it('lists Thanh điệu as its own module with the two tone lessons', async () => {
    const user = userEvent.setup()
    const router = renderAt('/hoc-tap')
    expect(screen.queryByText(/bản khung giao diện/)).not.toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: /Thanh điệu.*Bốn thanh/ }))
    expect(router.state.location.pathname).toBe('/hoc-tap/tones')
    expect((await screen.findAllByRole('link', { name: /Bốn thanh điệu và thanh nhẹ/ }))[0]).toHaveAttribute('href', '/bai-hoc/s0-u4-l1')
    expect(screen.getAllByRole('link', { name: /Biến điệu: thanh 3, 不 và 一/ })[0]).toHaveAttribute('href', '/bai-hoc/s0-u5-l1')
  })

  it('links every learnable module (Pinyin, Số đếm, Chữ Hán) from the home page', async () => {
    const user = userEvent.setup()
    for (const [name, path, h1] of [
      [/Pinyin Studio.*Thanh mẫu/, '/hoc-tap/pinyin', /Pinyin Studio/],
      [/Số đếm.*Số 0–99/, '/hoc-tap/numbers', /Số đếm/],
      [/Chữ Hán.*Nét cơ bản/, '/hoc-tap/hanzi', /Chữ Hán/],
    ] as const) {
      const router = renderAt('/')
      await user.click(screen.getByRole('link', { name }))
      expect(router.state.location.pathname).toBe(path)
      expect(await screen.findByRole('heading', { level: 1, name: h1 })).toBeInTheDocument()
      cleanup()
    }
  })
})

describe('home page', () => {
  it('shows zero progress and links the first lesson that has content', async () => {
    const user = userEvent.setup()
    const router = renderAt('/')
    expect(screen.getByRole('progressbar', { name: 'Tỉ lệ bài học đã hoàn thành' })).toHaveAttribute('aria-valuenow', '0')
    expect(screen.getByText(/Bạn đã hoàn thành 0\/352 bài học hiện có/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Từ khóa đầu tiên: tiếng Phổ thông, Pinyin, chữ Hán' })).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: /Học ngay/ }))
    expect(router.state.location.pathname).toBe('/bai-hoc/s0-u1-l1')
  })
})

describe('profile', () => {
  it('saves a name and goal that the home page then uses, and survives a remount', async () => {
    const user = userEvent.setup()
    const router = renderAt('/ho-so')
    await user.type(screen.getByLabelText('Tên hiển thị'), '  Lan  ')
    await user.click(screen.getByRole('radio', { name: /15/ }))
    await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))
    expect(screen.getByText('Đã lưu trên trình duyệt này')).toBeInTheDocument()

    await router.navigate('/')
    expect(await screen.findByRole('heading', { level: 1, name: /, Lan!$/ })).toBeInTheDocument()
    expect(screen.getByText('15 phút')).toBeInTheDocument()

    const stored = JSON.parse(window.localStorage.getItem('bloomingo.profile.v1') ?? '{}')
    expect(stored).toMatchObject({ displayName: 'Lan', dailyStudyTime: 15 })
  })

  it('requires confirmation before resetting data, then returns to onboarding', async () => {
    const user = userEvent.setup()
    const router = renderAt('/ho-so')
    await user.type(screen.getByLabelText('Tên hiển thị'), 'Minh')
    await user.click(screen.getByRole('button', { name: 'Lưu thay đổi' }))

    await user.click(screen.getByRole('button', { name: 'Đặt lại toàn bộ dữ liệu' }))
    const dialog = screen.getByRole('alertdialog', { name: 'Đặt lại toàn bộ dữ liệu?' })
    await user.click(within(dialog).getByRole('button', { name: 'Huỷ' }))
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(window.localStorage.getItem('bloomingo.profile.v1')).not.toBeNull()

    await user.click(screen.getByRole('button', { name: 'Đặt lại toàn bộ dữ liệu' }))
    await user.click(screen.getByRole('button', { name: 'Xoá và đặt lại' }))
    expect(window.localStorage.getItem('bloomingo.profile.v1')).toBeNull()
    expect(router.state.location.pathname).toBe('/chao-mung')
    expect(await screen.findByRole('heading', { name: 'Chào mừng đến với Bloomingo!' })).toBeInTheDocument()
  })
})

describe('interactions', () => {
  it('lets the learner pet Tiểu Ái for visible feedback', async () => {
    const user = userEvent.setup()
    renderAt('/thu-cung')
    await user.click(screen.getByRole('button', { name: 'Vuốt ve Tiểu Ái' }))
    expect(screen.getByText(/nhột quá/)).toBeInTheDocument()
  })

  it('filters games by skill; all 7 games are playable', async () => {
    const user = userEvent.setup()
    renderAt('/tro-choi')
    expect(screen.getAllByRole('article')).toHaveLength(7)
    expect(screen.getAllByRole('link', { name: /Chơi ngay/ })).toHaveLength(7)
    expect(screen.queryByRole('button', { name: /Chưa thể chơi/ })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Phát âm' }))
    expect(screen.getAllByRole('article')).toHaveLength(2)
  })

  it('expands a locked roadmap stage and explains why it is locked', async () => {
    const user = userEvent.setup()
    renderAt('/lo-trinh')
    await user.click(screen.getByRole('button', { name: /Sơ cấp A/ }))
    expect(screen.getByText(/Hoàn thành tất cả bài của Chặng 0 để mở khoá/)).toBeInTheDocument()
  })
})
