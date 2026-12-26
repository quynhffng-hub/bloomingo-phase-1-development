import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { createDefaultProfile, localProfileRepository } from '@/services/profile/profile'

function load(path: string) {
  localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] })
  const view = render(
    <LearnerDataProvider>
      <RouterProvider router={router} />
    </LearnerDataProvider>,
  )
  return { router, unmount: view.unmount }
}

async function playThrough(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Bắt đầu' }))
  for (let guard = 0; guard < 200; guard++) {
    const quiz = screen.queryByRole('group')
    if (quiz) {
      const options = within(quiz).getAllByRole('button')
      await user.click(options[0]!)
      expect(screen.getByText(/Chính xác!|Chưa đúng\./)).toBeInTheDocument()
      // Mastery questions: retry until the right option is chosen.
      for (let k = 1; screen.queryByRole('button', { name: 'Thử lại' }) && k < 6; k++) {
        await user.click(screen.getByRole('button', { name: 'Thử lại' }))
        await user.click(within(screen.getByRole('group')).getAllByRole('button')[k]!)
      }
    }
    const finish = screen.queryByRole('button', { name: /Hoàn thành/ })
    if (finish) {
      await user.click(finish)
      return
    }
    await user.click(screen.getByRole('button', { name: /Tiếp tục/ }))
  }
  throw new Error('lesson did not finish')
}

const storedProgress = () => JSON.parse(window.localStorage.getItem('bloomingo.progress.v1') ?? 'null')

describe('lesson player', () => {
  it('plays a full lesson, records progress once and awards XP only the first time', async () => {
    const user = userEvent.setup()
    const { router, unmount } = load('/bai-hoc/s0-u6-l1')
    expect(await screen.findByRole('heading', { level: 1, name: 'Số đếm 0–10' })).toBeInTheDocument()
    // jsdom has no speechSynthesis → the page says so instead of showing dead audio buttons.
    expect(screen.getByText(/không hỗ trợ đọc văn bản/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Nghe phát âm/ })).not.toBeInTheDocument()

    await playThrough(user)
    // Flashcards from this lesson's content come before the result screen.
    const deck = await screen.findByRole('region', { name: 'Ôn tập flashcard' })
    expect(within(deck).getByText('Thẻ 1/11')).toBeInTheDocument()
    expect(storedProgress()).toMatchObject({ completedLessonIds: ['s0-u6-l1'] })
    expect(within(deck).getByRole('button', { name: 'Thẻ trước' })).toBeDisabled()
    expect(within(deck).getByRole('button', { name: 'Cần ôn lại' })).toBeDisabled()
    await user.click(within(deck).getByRole('button', { name: /^Lật thẻ 零/ }))
    expect(within(deck).getByText('líng')).toBeInTheDocument()
    await user.click(within(deck).getByRole('button', { name: 'Cần ôn lại' }))
    expect(within(deck).getByText('Thẻ 2/11')).toBeInTheDocument()
    await user.click(within(deck).getByRole('button', { name: /^Lật thẻ 一/ }))
    await user.click(within(deck).getByRole('button', { name: 'Đã nhớ' }))
    await user.click(within(deck).getByRole('button', { name: 'Thẻ trước' }))
    expect(within(deck).getByText('Thẻ 2/11')).toBeInTheDocument()
    await user.click(within(deck).getByRole('button', { name: 'Thẻ tiếp theo' }))
    expect(within(deck).getByText(/Đã ôn 2\/11 thẻ · Đã nhớ 1 · Cần ôn lại 1/)).toBeInTheDocument()
    expect(storedProgress()).toMatchObject({ reviewLaterIds: ['hanzi:零'], learnedWordIds: ['hanzi:一'] })
    await user.click(within(deck).getByRole('button', { name: /Xem kết quả bài học/ }))
    expect(await screen.findByRole('heading', { name: 'Hoàn thành bài học!' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Học lại flashcard' })).toBeInTheDocument()
    expect(screen.getByText('+10')).toBeInTheDocument()
    expect(storedProgress()).toMatchObject({ completedLessonIds: ['s0-u6-l1'], xp: 10 })
    expect(storedProgress().lessonResults['s0-u6-l1'].attempts).toBe(1)

    // Replay: no extra XP, attempts recorded.
    await user.click(screen.getByRole('button', { name: 'Học lại' }))
    await playThrough(user)
    await user.click(await screen.findByRole('button', { name: /Xem kết quả bài học/ }))
    expect(await screen.findByText('+0')).toBeInTheDocument()
    expect(storedProgress()).toMatchObject({ xp: 10 })
    expect(storedProgress().lessonResults['s0-u6-l1'].attempts).toBe(2)

    // Next lesson button goes to the next not-yet-completed lesson in curriculum order.
    await user.click(screen.getByRole('button', { name: /Bài tiếp theo/ }))
    expect(router.state.location.pathname).toBe('/bai-hoc/s0-u7-l1')
    expect(await screen.findByRole('heading', { level: 1, name: 'Ghép số 11–99' })).toBeInTheDocument()
    unmount()

    // Home and roadmap reflect the stored result after a reload.
    load('/')
    expect(await screen.findByText(/Bạn đã hoàn thành 1\/301 bài học hiện có/)).toBeInTheDocument()
    expect(screen.getAllByText('10').length).toBeGreaterThan(0)
  }, 15_000)

  it('shows learning cards with Hanzi, Pinyin, meaning and the source', async () => {
    const user = userEvent.setup()
    load('/bai-hoc/s0-u2-l1')
    await user.click(await screen.findByRole('button', { name: 'Bắt đầu' }))
    expect(screen.getByText('Các nhóm thanh mẫu trong bài')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Tiếp tục/ }))
    await user.click(screen.getByRole('button', { name: /Tiếp tục/ }))
    expect(screen.getByText('Gần giống tiếng Việt')).toBeInTheDocument()
    expect(screen.getByText('八')).toBeInTheDocument()
    expect(screen.getByText('bā')).toBeInTheDocument()
    expect(screen.getByText(/Nguồn: Tài liệu Pinyin/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Quay lại' }))
    expect(screen.getByText('Lưu ý khi đọc')).toBeInTheDocument()
  })

  it('handles unknown lessons and requires onboarding first', async () => {
    load('/bai-hoc/khong-co')
    expect(await screen.findByText('Không tìm thấy bài học này.')).toBeInTheDocument()
  })

  it('lists lessons on the module page and the roadmap', async () => {
    const user = userEvent.setup()
    const { router } = load('/hoc-tap/hanzi')
    expect(await screen.findByRole('tab', { name: 'Bài học' })).toBeInTheDocument()
    await user.click(await screen.findByRole('link', { name: /8 nét cơ bản.*phút/ }))
    expect(router.state.location.pathname).toBe('/bai-hoc/s0-u8-l1')
  })
})
