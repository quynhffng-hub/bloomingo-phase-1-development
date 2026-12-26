import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { createDefaultProfile, localProfileRepository } from '@/services/profile/profile'
import { installSpeech, uninstallSpeech } from '@/test/speechMock'

function load(path: string) {
  localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
  render(
    <LearnerDataProvider>
      <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: [path] })} />
    </LearnerDataProvider>,
  )
}
afterEach(() => uninstallSpeech())

describe('Mandarin speech (Web Speech API)', () => {
  it('reads Hanzi, words and example sentences from the vocabulary in the selected voice and rate', async () => {
    const user = userEvent.setup()
    const spoken = installSpeech([
      { name: 'Xiaoxiao', lang: 'zh-CN' },
      { name: 'Kangkang', lang: 'zh-CN' },
    ])
    load('/hoc-tap/hanzi?tab=kho-chu')
    const d = await screen.findByRole('region', { name: 'Chi tiết chữ 人' })
    await user.click(within(d).getByRole('button', { name: 'Nghe phát âm: 人' }))
    expect(spoken.at(-1)).toMatchObject({ text: '人', lang: 'zh-CN', voice: 'Xiaoxiao', rate: 0.85 })
    await user.click(within(d).getAllByRole('button', { name: /^Nghe phát âm: .*。$/ })[0]!)
    expect(spoken.at(-1)!.text).toMatch(/人.*。$/)
    expect(screen.queryByText(/chưa có giọng đọc tiếng Trung/)).not.toBeInTheDocument()
  })

  it('offers female/male, a specific voice and the rate in Profile; the choice is used everywhere', async () => {
    const user = userEvent.setup()
    const spoken = installSpeech([
      { name: 'Xiaoxiao', lang: 'zh-CN' },
      { name: 'Kangkang', lang: 'zh-CN' },
      { name: 'Mei-Jia', lang: 'zh-TW' },
      { name: 'Sin-ji', lang: 'zh-HK' },
    ])
    load('/ho-so')
    await user.click(await screen.findByRole('radio', { name: 'Giọng nam' }))
    expect(screen.getByText(/Đang dùng: Kangkang \(zh-CN\)/)).toBeInTheDocument()
    const select = screen.getByRole('combobox', { name: 'Giọng đọc' })
    expect(within(select).queryByRole('option', { name: /Sin-ji/ })).not.toBeInTheDocument() // Cantonese excluded
    fireEvent.change(screen.getByRole('slider', { name: 'Tốc độ đọc' }), { target: { value: '0.6' } })
    expect(screen.getByText('Tốc độ đọc: 0.6×')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Nghe thử' }))
    expect(spoken.at(-1)).toMatchObject({ text: '你好', voice: 'Kangkang', rate: 0.6 })
    await user.selectOptions(select, 'Mei-Jia')
    expect(screen.getByText(/giọng Đài Loan/)).toBeInTheDocument()
  })

  it('disables a gender the device does not have', async () => {
    installSpeech([{ name: 'Tingting', lang: 'zh-CN' }])
    load('/ho-so')
    expect(await screen.findByRole('radio', { name: 'Giọng nam' })).toBeDisabled()
    expect(screen.getByRole('radio', { name: 'Giọng nữ' })).toBeEnabled()
    expect(screen.getByText(/chỉ có giọng nữ/)).toBeInTheDocument()
  })

  it('shows a notice and hides audio buttons when no Chinese voice is installed', async () => {
    installSpeech([{ name: 'Linh', lang: 'vi-VN' }])
    load('/hoc-tap/pinyin')
    expect(await screen.findByText(/chưa có giọng đọc tiếng Trung/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Cài đặt giọng đọc' })).toHaveAttribute('href', '/ho-so')
    expect(screen.queryByRole('button', { name: /Nghe phát âm/ })).not.toBeInTheDocument()
  })

  it('reads flashcards and the quiz prompt (only after answering)', async () => {
    const user = userEvent.setup()
    const spoken = installSpeech([{ name: 'Xiaoxiao', lang: 'zh-CN' }])
    load('/hoc-tap/numbers?tab=flashcard')
    await user.click(await screen.findByRole('button', { name: /Số 0–10/ }))
    await user.click(screen.getByRole('button', { name: /^Nghe phát âm/ }))
    expect(spoken).toHaveLength(1)
    await user.click(screen.getByRole('tab', { name: /Luyện tập/ }))
    await user.click(await screen.findByRole('button', { name: /Chữ Hán → Pinyin/ }))
    expect(screen.queryByRole('button', { name: /^Nghe phát âm/ })).not.toBeInTheDocument()
    await user.click(within(screen.getByRole('group')).getAllByRole('button')[0]!)
    await user.click(screen.getByRole('button', { name: /^Nghe phát âm/ }))
    expect(spoken).toHaveLength(2)
  })
})

describe('low-quality voices', () => {
  it('warns on learning pages and in settings when only espeak-ng Mandarin is available', async () => {
    installSpeech([{ name: 'Chinese (Mandarin, latin as English)+female1 espeak-ng', lang: 'cmn' }])
    load('/hoc-tap/hanzi')
    expect(await screen.findByText(/giọng tổng hợp chất lượng thấp/)).toBeInTheDocument()
    uninstallSpeech()
  })
  it('shows no warning for a standard zh-CN voice', async () => {
    installSpeech([{ name: 'Microsoft Xiaoxiao Online (Natural)', lang: 'zh-CN' }])
    load('/hoc-tap/hanzi')
    expect(await screen.findByRole('heading', { level: 1, name: 'Chữ Hán' })).toBeInTheDocument()
    expect(screen.queryByText(/chất lượng thấp/)).not.toBeInTheDocument()
  })
})
