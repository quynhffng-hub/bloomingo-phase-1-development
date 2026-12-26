import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { PROFILE_STORAGE_KEY } from '@/services/profile/profile'

/** Each call simulates a fresh page load: new provider state read from localStorage. */
function load(path = '/') {
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] })
  const view = render(
    <LearnerDataProvider>
      <RouterProvider router={router} />
    </LearnerDataProvider>,
  )
  return { router, unmount: view.unmount }
}

const stored = () => JSON.parse(window.localStorage.getItem(PROFILE_STORAGE_KEY) ?? 'null')
const heading = (name: string | RegExp) => screen.findByRole('heading', { level: 1, name })
const click = (user: ReturnType<typeof userEvent.setup>, name: string | RegExp) => user.click(screen.getByRole('button', { name }))

describe('onboarding', () => {
  it('shows onboarding on first visit, from any route', async () => {
    const { router } = load('/tro-choi')
    expect(router.state.location.pathname).toBe('/chao-mung')
    expect(await heading('Chào mừng đến với Bloomingo!')).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Tiến trình thiết lập' })).toHaveAttribute('aria-valuenow', '0')
    expect(screen.queryByRole('button', { name: 'Quay lại' })).not.toBeInTheDocument()
  })

  it('completes the 5-step flow, saves to localStorage and lands on home', async () => {
    const user = userEvent.setup()
    const { router, unmount } = load()

    await click(user, 'Bắt đầu')
    expect(await heading('Bạn học tiếng Trung để làm gì?')).toBeInTheDocument()
    expect(screen.getByText('Bước 2/5 · Mục tiêu')).toBeInTheDocument()

    // Validation: cannot continue without a goal.
    await click(user, /Tiếp tục/)
    expect(screen.getByText(/Hãy chọn ít nhất một mục tiêu/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Bạn học tiếng Trung để làm gì?')

    await user.click(screen.getByRole('checkbox', { name: /Du lịch/ }))
    await user.click(screen.getByRole('checkbox', { name: /Công việc/ }))
    expect(screen.queryByText(/Hãy chọn ít nhất một mục tiêu/)).not.toBeInTheDocument()
    expect(screen.getByText('Đã chọn 2 mục tiêu')).toBeInTheDocument()
    await click(user, /Tiếp tục/)

    expect(await heading('Trình độ hiện tại của bạn?')).toBeInTheDocument()
    await click(user, /Tiếp tục/)
    expect(screen.getByText(/Hãy chọn trình độ của bạn/)).toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: /Tôi biết một chút Pinyin/ }))
    await click(user, /Tiếp tục/)

    expect(await heading('Mỗi ngày bạn muốn học bao lâu?')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /10 phút/ })).toBeChecked()
    await user.click(screen.getByRole('radio', { name: /15 phút/ }))
    await click(user, /Tiếp tục/)

    expect(await heading('Mọi thứ đã sẵn sàng!')).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Tiến trình thiết lập' })).toHaveAttribute('aria-valuenow', '100')
    expect(screen.getByText('Du lịch, Công việc')).toBeInTheDocument()
    expect(screen.getByText('Tôi biết một chút Pinyin')).toBeInTheDocument()
    expect(screen.getByText('15 phút · Chăm chỉ')).toBeInTheDocument()

    await click(user, /Bắt đầu hành trình/)
    expect(router.state.location.pathname).toBe('/')
    expect(await screen.findByText('Thiết lập hoàn tất!')).toBeInTheDocument()
    expect(screen.getByText('15 phút')).toBeInTheDocument()

    expect(stored()).toMatchObject({
      learningGoals: ['travel', 'work'],
      currentLevel: 'some-pinyin',
      dailyStudyTime: 15,
      onboardingCompleted: true,
    })
    expect(window.localStorage.getItem('bloomingo.onboarding-draft.v1')).toBeNull()

    // Next visit: onboarding is skipped, home loads directly.
    unmount()
    const second = load('/')
    expect(second.router.state.location.pathname).toBe('/')
    expect(await heading(/^Chào buổi/)).toBeInTheDocument()
    // Visiting the onboarding URL directly also returns home.
    second.unmount()
    const third = load('/chao-mung')
    expect(third.router.state.location.pathname).toBe('/')
  })

  it('lets learners go back and change answers, including from the summary', async () => {
    const user = userEvent.setup()
    load()
    await click(user, 'Bắt đầu')
    await user.click(screen.getByRole('checkbox', { name: /Học tập/ }))
    await click(user, /Tiếp tục/)
    await user.click(screen.getByRole('radio', { name: /Tôi hoàn toàn mới/ }))
    await click(user, 'Quay lại')
    expect(screen.getByRole('checkbox', { name: /Học tập/ })).toBeChecked()
    await click(user, /Tiếp tục/)
    expect(screen.getByRole('radio', { name: /Tôi hoàn toàn mới/ })).toBeChecked()
    await click(user, /Tiếp tục/)
    await click(user, /Tiếp tục/)

    await user.click(screen.getByRole('button', { name: 'Sửa trình độ' }))
    expect(await heading('Trình độ hiện tại của bạn?')).toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: /Tôi đã từng học tiếng Trung/ }))
    await click(user, /Tiếp tục/)
    await click(user, /Tiếp tục/)
    expect(screen.getByText('Tôi đã từng học tiếng Trung')).toBeInTheDocument()
    expect(screen.getByText(/Bài kiểm tra xếp lớp sẽ ra mắt sau/)).toBeInTheDocument()
  })

  it('supports skipping each question and skipping the whole setup', async () => {
    const user = userEvent.setup()
    const first = load()
    await click(user, 'Bắt đầu')
    await click(user, 'Bỏ qua')
    await click(user, 'Bỏ qua')
    await click(user, 'Bỏ qua')
    expect(await heading('Mọi thứ đã sẵn sàng!')).toBeInTheDocument()
    const summary = screen.getByRole('heading', { level: 1 }).closest('div')!.parentElement!
    expect(within(summary).getAllByText('Đã bỏ qua')).toHaveLength(2)
    first.unmount()
    window.localStorage.clear()

    const second = load()
    await click(user, 'Bỏ qua thiết lập')
    expect(second.router.state.location.pathname).toBe('/')
    expect(stored()).toMatchObject({ learningGoals: [], currentLevel: null, dailyStudyTime: 10, onboardingCompleted: true })
  })

  it('resumes an unfinished onboarding after a page reload', async () => {
    const user = userEvent.setup()
    const first = load()
    await click(user, 'Bắt đầu')
    await user.click(screen.getByRole('checkbox', { name: /Văn hoá & giải trí/ }))
    await click(user, /Tiếp tục/)
    expect(await heading('Trình độ hiện tại của bạn?')).toBeInTheDocument()
    first.unmount()

    load('/')
    expect(await heading('Trình độ hiện tại của bạn?')).toBeInTheDocument()
    await click(user, 'Quay lại')
    expect(screen.getByRole('checkbox', { name: /Văn hoá & giải trí/ })).toBeChecked()
    expect(stored()).toBeNull() // nothing is marked complete until the learner finishes
  })

  it('can be redone from the profile, prefilled with saved answers, or cancelled', async () => {
    const user = userEvent.setup()
    const first = load()
    await click(user, 'Bắt đầu')
    await user.click(screen.getByRole('checkbox', { name: /Sở thích cá nhân/ }))
    await click(user, /Tiếp tục/)
    await user.click(screen.getByRole('radio', { name: /Tôi hoàn toàn mới/ }))
    await click(user, /Tiếp tục/)
    await click(user, /Tiếp tục/)
    await click(user, /Bắt đầu hành trình/)
    first.unmount()

    const { router } = load('/ho-so')
    expect(screen.getByText('Sở thích cá nhân')).toBeInTheDocument()
    await user.click(screen.getByRole('link', { name: /Thực hiện lại thiết lập/ }))
    expect(router.state.location.pathname).toBe('/chao-mung')
    expect(screen.queryByRole('button', { name: 'Bỏ qua thiết lập' })).not.toBeInTheDocument()

    // Cancel returns to profile without changes.
    await user.click(screen.getByRole('link', { name: 'Huỷ' }))
    expect(router.state.location.pathname).toBe('/ho-so')

    await user.click(screen.getByRole('link', { name: /Thực hiện lại thiết lập/ }))
    await click(user, 'Bắt đầu')
    expect(screen.getByRole('checkbox', { name: /Sở thích cá nhân/ })).toBeChecked()
    await user.click(screen.getByRole('checkbox', { name: /Du lịch/ }))
    await click(user, /Tiếp tục/)
    expect(screen.getByRole('radio', { name: /Tôi hoàn toàn mới/ })).toBeChecked()
    await click(user, /Tiếp tục/)
    await user.click(screen.getByRole('radio', { name: /Nhẹ nhàng/ }))
    await click(user, /Tiếp tục/)
    await click(user, 'Lưu và về Trang chủ')

    expect(router.state.location.pathname).toBe('/')
    expect(await screen.findByText('Đã cập nhật thiết lập.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Đóng thông báo' }))
    expect(screen.queryByText('Đã cập nhật thiết lập.')).not.toBeInTheDocument()
    expect(stored()).toMatchObject({ learningGoals: ['travel', 'personal'], currentLevel: 'new', dailyStudyTime: 5, onboardingCompleted: true })
  })
})
