import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { numbersData } from '@/data/content/foundations'
import { createDefaultProfile, localProfileRepository } from '@/services/profile/profile'

function load(path = '/hoc-tap/numbers') {
  localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
  const router = createMemoryRouter(appRoutes, { initialEntries: [path] })
  render(
    <LearnerDataProvider>
      <RouterProvider router={router} />
    </LearnerDataProvider>,
  )
  return router
}
const stored = () => JSON.parse(window.localStorage.getItem('bloomingo.progress.v1') ?? '{}')

describe('Numbers studio', () => {
  it('lists the number lessons in small units and shows the module progress block', async () => {
    load()
    expect(await screen.findByRole('heading', { level: 1, name: 'Số đếm' })).toBeInTheDocument()
    for (const t of ['Số đếm 0–10', 'Ghép số 11–99', 'Giờ và tuổi', 'Tiền và giá cả', 'Thập phân, phân số, phần trăm, số thứ tự'])
      expect(screen.getByRole('link', { name: new RegExp(t) })).toBeInTheDocument()
    expect(screen.getByText('Bài học: 0/8')).toBeInTheDocument()
    expect(screen.getByText('Chưa có lượt luyện tập')).toBeInTheDocument()
  })

  it('shows number details with Hanzi, Pinyin, meaning and rule; no audio button without audio', async () => {
    const user = userEvent.setup()
    load('/hoc-tap/numbers?tab=bang-so')
    await user.click(await screen.findByRole('button', { name: '28: 二十八' }))
    const d = screen.getByRole('region', { name: 'Chi tiết số 28' })
    expect(within(d).getByText('二十八')).toBeInTheDocument()
    expect(within(d).getByText('èrshíbā')).toBeInTheDocument()
    expect(within(d).getByText('hai mươi tám')).toBeInTheDocument()
    expect(within(d).getByText(/21–99/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Nghe phát âm/ })).not.toBeInTheDocument()
  })

  it('runs a flashcard deck (flip, grade) and records a practice session', async () => {
    const user = userEvent.setup()
    load('/hoc-tap/numbers?tab=flashcard')
    await user.click(await screen.findByRole('button', { name: /Số 0–10/ }))
    for (let i = 0; i < 11; i++) {
      expect(screen.getByRole('button', { name: 'Đã nhớ' })).toBeDisabled()
      await user.click(screen.getByRole('button', { name: /Lật thẻ/ }))
      await user.click(screen.getByRole('button', { name: i % 2 ? 'Chưa nhớ' : 'Đã nhớ' }))
    }
    expect(screen.getByText('Đã nhớ 6/11 thẻ')).toBeInTheDocument()
    expect(stored().practice.numbers).toMatchObject({ sessions: 1 })
    expect(stored().xp).toBe(0)
  })

  it('checks a built number against the data (correct, then wrong)', async () => {
    const user = userEvent.setup()
    load('/hoc-tap/numbers?tab=ghep-so')
    const target = async () => Number((await screen.findByText(/^Viết số/)).textContent!.replace(/\D/g, ''))
    const n = await target()
    const tiles = screen.getByRole('group', { name: 'Ô chữ số' })
    for (const ch of numbersData.items[n]!.hanzi) await user.click(within(tiles).getByRole('button', { name: new RegExp(`^${ch} `) }))
    await user.click(screen.getByRole('button', { name: 'Kiểm tra' }))
    expect(screen.getByText('Chính xác!')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Tiếp tục' }))

    await user.click(within(screen.getByRole('group', { name: 'Ô chữ số' })).getByRole('button', { name: /^十 / }))
    await user.click(screen.getByRole('button', { name: 'Kiểm tra' }))
    expect(screen.getByText('Chưa đúng.')).toBeInTheDocument()
    expect(screen.getByText('Đúng: 1')).toBeInTheDocument()
  })

  it('runs a quiz with the shared question component and the daily-life reference', async () => {
    const user = userEvent.setup()
    load('/hoc-tap/numbers?tab=luyen-tap')
    await user.click(await screen.findByRole('button', { name: /Số → chữ Hán/ }))
    for (let i = 0; i < 10; i++) {
      await user.click(within(screen.getByRole('group')).getAllByRole('button')[0]!)
      await user.click(screen.getByRole('button', { name: i === 9 ? 'Xem kết quả' : 'Tiếp tục' }))
    }
    expect(screen.getByText(/Kết quả: \d+\/10/)).toBeInTheDocument()
    expect(screen.getByText(/Luyện tập: 1 lượt/)).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: /Đời sống/ }))
    expect(screen.getByText('Giờ (số giờ + 点 + số phút + 分)')).toBeInTheDocument()
    expect(screen.getByText('Phần trăm')).toBeInTheDocument()
  })
})
