import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { createDefaultProfile, localProfileRepository } from '@/services/profile/profile'
import { diskStrokeLoader } from '@/test/strokeFixtures'
import { setStrokeDataLoader } from './strokeOrder'

beforeAll(() => setStrokeDataLoader(diskStrokeLoader))
afterAll(() => setStrokeDataLoader(null))

function load(path = '/hoc-tap/hanzi') {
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

describe('Hanzi studio', () => {
  it('lists the 8 beginner Hanzi lessons and the module progress block', async () => {
    load()
    expect(await screen.findByRole('heading', { level: 1, name: 'Chữ Hán' })).toBeInTheDocument()
    for (const t of ['8 nét cơ bản', 'Nét phát sinh', 'Quy tắc thứ tự viết', 'Bộ thủ cấp 1 \\(phần 1\\)', 'Cấu tạo chữ Hán', 'Nhận diện mặt chữ', 'Phân biệt chữ dễ nhầm'])
      expect(screen.getByRole('link', { name: new RegExp(t) })).toBeInTheDocument()
    expect(screen.getByText('Bài học: 0/10')).toBeInTheDocument()
  })

  it('shows a character with Pinyin, tone, meaning, words and example sentence; search filters; no fake audio', async () => {
    const user = userEvent.setup()
    load('/hoc-tap/hanzi?tab=kho-chu')
    const d = await screen.findByRole('region', { name: 'Chi tiết chữ 人' })
    expect(within(d).getByText('rén')).toBeInTheDocument()
    expect(within(d).getByText('Thanh 2')).toBeInTheDocument()
    expect(within(d).getByText('người')).toBeInTheDocument()
    expect(within(d).getByText('Thứ tự viết · 2 nét')).toBeInTheDocument()
    expect(await within(d).findByRole('img', { name: 'Hoạt ảnh thứ tự viết chữ 人, 2 nét' })).toBeInTheDocument()
    expect(within(d).getByText('Câu ví dụ')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Nghe phát âm/ })).not.toBeInTheDocument()

    await user.type(screen.getByRole('searchbox'), 'shou')
    const list = screen.getByRole('group', { name: 'Danh sách chữ' })
    await user.click(within(list).getByRole('button', { name: /^手 shǒu/ }))
    const d2 = screen.getByRole('region', { name: 'Chi tiết chữ 手' })
    expect(within(d2).getByText('bàn tay')).toBeInTheDocument()
    expect(within(d2).getByText(/手机/)).toBeInTheDocument()

    await user.clear(screen.getByRole('searchbox'))
    await user.type(screen.getByRole('searchbox'), 'zzzz')
    expect(screen.getByText(/Không tìm thấy chữ phù hợp/)).toBeInTheDocument()
  })

  it('illustrates basic strokes and stroke order from the sourced rules', async () => {
    const user = userEvent.setup()
    load('/hoc-tap/hanzi?tab=net-viet')
    // Stroke analysis (水 by default): numbered strokes with names from the validated data.
    expect(await screen.findByRole('img', { name: /^Phân tích thứ tự viết chữ 水: 4 nét — 1\. 竖钩, 2\. 横撇, 3\. 撇, 4\. 捺$/ })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /^2 · 横撇/ }))
    expect(screen.getByText('héngpiě')).toBeInTheDocument()
    expect(screen.getByText(/— Ngang phẩy/)).toBeInTheDocument()
    // 8 basic strokes: real stroke shapes found in the reference's example characters.
    const picker = screen.getByRole('group', { name: '8 nét cơ bản' })
    expect(within(picker).getAllByRole('button')).toHaveLength(8)
    expect(await screen.findByRole('img', { name: /^Hình nét Ngang/ })).toBeInTheDocument()
    await user.click(within(picker).getByRole('button', { name: /Gập/ }))
    expect(await screen.findByRole('img', { name: 'Nét Gập trong chữ 口' })).toBeInTheDocument()
    expect(screen.getByText(/Gập khúc giữa ngang và sổ — đi đúng theo mũi tên/)).toBeInTheDocument()
    // Every rule example is animated from the open stroke dataset (order cross-checked in strokeData.test.ts).
    for (const [ch, n] of [['十', 2], ['人', 2], ['三', 3], ['明', 8], ['用', 5], ['国', 8], ['小', 3]] as const)
      expect(screen.getByRole('img', { name: `Hoạt ảnh thứ tự viết chữ ${ch}, ${n} nét` })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'xem giấy phép' })).toHaveAttribute('href', '/strokes/ARPHICPL.TXT')
    expect(screen.getAllByText(/Make Me a Hanzi/).length).toBeGreaterThan(0)
  })

  it('shows radical cards and keeps flagged radicals out', async () => {
    const user = userEvent.setup()
    load('/hoc-tap/hanzi?tab=bo-thu')
    const grid = await screen.findByRole('group', { name: 'Bộ thủ cấp 1' })
    expect(within(grid).queryByRole('button', { name: 'Bộ 艹' })).not.toBeInTheDocument()
    expect(within(grid).getAllByRole('button')).toHaveLength(19)
    await user.click(within(grid).getByRole('button', { name: 'Bộ 水' }))
    expect(screen.getAllByText('nước').length).toBeGreaterThan(0)
    expect(screen.getByText(/Dạng khác: 氵/)).toBeInTheDocument()
    // Memory picture: illustration + hint, clearly marked as a memory aid (not the character's origin).
    expect(screen.getByRole('img', { name: 'Hình minh họa gợi nhớ: dòng nước và giọt nước' })).toBeInTheDocument()
    expect(screen.getByText(/Gợi nhớ:/)).toBeInTheDocument()
    expect(screen.getByText(/không phải nguồn gốc lịch sử của chữ/)).toBeInTheDocument()
    expect(screen.getByText(/Đang chờ kiểm duyệt/)).toBeInTheDocument()
  })

  it('checks stroke order in the writing pad; free tracing is self-graded; records practice without XP', async () => {
    const user = userEvent.setup()
    load('/hoc-tap/hanzi?tab=luyen-viet')
    await user.click(await screen.findByRole('button', { name: /Chữ ví dụ của quy tắc viết/ }))
    expect(screen.getByRole('application', { name: /Ô viết chữ 十/ })).toBeInTheDocument()
    expect(await screen.findByText('Viết nét đầu tiên vào ô.')).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByText('Đang tải dữ liệu nét…')).not.toBeInTheDocument())
    expect(screen.getByText('Nét 0/2 · Lỗi: 0')).toBeInTheDocument()
    // The result comes from the stroke check only; it cannot be skipped by self-grading.
    expect(screen.getByRole('button', { name: 'Chữ tiếp theo' })).toBeDisabled()
    expect(screen.queryByRole('button', { name: 'Viết tốt' })).not.toBeInTheDocument()

    const total = Number(/Chữ 1\/(\d+)/.exec(screen.getByText(/^Chữ 1\//).textContent!)![1])
    for (let i = 0; i < total; i++) {
      // Free-tracing mode stays on for the rest of the session once chosen.
      const free = screen.queryByRole('button', { name: 'Tô tự do' })
      if (free) await user.click(free)
      expect(screen.getByRole('img', { name: /Ô luyện viết chữ/ })).toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: i < 2 ? 'Viết tốt' : 'Cần luyện thêm' }))
    }
    expect(screen.getByText(`Viết đạt 2/${total} chữ`)).toBeInTheDocument()
    expect(stored().practice.hanzi).toMatchObject({ sessions: 1 })
    expect(stored().xp).toBe(0)
  })

  it('adds characters marked "Đã nhớ" in flashcards to the shared learned-words list', async () => {
    const user = userEvent.setup()
    load('/hoc-tap/hanzi?tab=flashcard')
    await user.click(await screen.findByRole('button', { name: /Chữ số 0–10/ }))
    for (let i = 0; i < 11; i++) {
      await user.click(screen.getByRole('button', { name: /Lật thẻ/ }))
      await user.click(screen.getByRole('button', { name: i < 4 ? 'Đã nhớ' : 'Chưa nhớ' }))
    }
    expect(screen.getByText('Đã nhớ 4/11 thẻ')).toBeInTheDocument()
    const ids: string[] = stored().learnedWordIds
    expect(ids).toHaveLength(4)
    expect(ids.every((id) => /^hanzi:./u.test(id))).toBe(true)
  })

  it('compares confusable sets and runs the confusable quiz', async () => {
    const user = userEvent.setup()
    load('/hoc-tap/hanzi?tab=phan-biet')
    expect(await screen.findByText('冫 (Bộ Băng) và 氵 (Bộ Thủy)')).toBeInTheDocument()
    expect(screen.getByText('日 (Bộ Nhật) và 目 (Bộ Mục)')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Luyện phân biệt/ }))
    for (let i = 0; i < 10; i++) {
      await user.click(within(screen.getByRole('group')).getAllByRole('button')[0]!)
      await user.click(screen.getByRole('button', { name: i === 9 ? 'Xem kết quả' : 'Tiếp tục' }))
    }
    expect(screen.getByText(/Kết quả: \d+\/10/)).toBeInTheDocument()
    expect(stored().practice.hanzi).toMatchObject({ sessions: 1 })
  })
})

describe('stroke-order steps', () => {
  it('goes stroke 1 → 2 → … → finished, and back to the whole character', async () => {
    const user = userEvent.setup()
    load('/hoc-tap/hanzi?tab=net-viet')
    await user.click(await screen.findByRole('button', { name: 'Xem từng bước' }))
    expect(screen.getByText('Bước 1/4: nét 1')).toBeInTheDocument()
    expect(within(screen.getByRole('list', { name: 'Các bước viết' })).getByRole('button', { name: 'Nét 1' })).toHaveAttribute('aria-current', 'step')
    for (let k = 2; k <= 4; k++) await user.click(screen.getByRole('button', { name: 'Nét tiếp theo' }))
    expect(screen.getByText('Hoàn thành chữ 水 — 4 nét')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Xem toàn bộ' }))
    expect(screen.getByText(/^4 nét · chạm vào/)).toBeInTheDocument()
  })
})
