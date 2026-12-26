import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { findLesson } from '@/data/lessons/lessons'
import { setStrokeDataLoader } from '@/features/hanzi/strokeOrder'
import { analyseSyllable, pronunciationGuide } from '@/features/pinyin/pronunciation'
import { createDefaultProfile, localProfileRepository } from '@/services/profile/profile'
import { diskStrokeLoader } from '@/test/strokeFixtures'
import { lifeExamples } from './numbersPractice'

beforeAll(() => setStrokeDataLoader(diskStrokeLoader))
afterAll(() => setStrokeDataLoader(null))

describe('pronunciation guide (from the Pinyin reference only)', () => {
  it('splits number syllables with the reference spelling rules', () => {
    expect(analyseSyllable('liù')).toEqual({ initial: 'l', final: 'iou', ruleIds: ['rule_abbreviation'] })
    expect(analyseSyllable('yī')).toEqual({ initial: null, final: 'i', ruleIds: ['rule_i_to_y'] })
    expect(analyseSyllable('wǔ')).toEqual({ initial: null, final: 'u', ruleIds: ['rule_u_to_w'] })
    expect(analyseSyllable('shí')).toEqual({ initial: 'sh', final: 'i', ruleIds: ['rule_special_i'] })
    expect(analyseSyllable('èr')).toEqual({ initial: null, final: 'er', ruleIds: [] })
  })
  it('never shows flagged text: group 6 name and the hidden s guide', () => {
    const q = pronunciationGuide('qī').find((l) => l.label === 'Thanh mẫu q')!
    expect(q.text).toMatch(/^Nhóm 6\./)
    expect(q.text).not.toContain('âm vòm')
    const s = pronunciationGuide('sān').find((l) => l.label === 'Thanh mẫu s')!
    expect(s.text).toContain('[xư]')
    expect(s.text).not.toContain('[xi]')
  })
  it('real-life examples come from the Numbers reference and contain the character', () => {
    for (const ch of ['零', '一', '五']) for (const e of lifeExamples(ch)) expect(e.hanzi).toContain(ch)
    expect(lifeExamples('零').length).toBeGreaterThan(0)
  })
})

describe('lesson s0-u6-l1: one number at a time', () => {
  it('alternates number cards and mastery questions for 0–10, then a mixed review', () => {
    const steps = findLesson('s0-u6-l1')!.steps
    for (let n = 0; n <= 10; n++) {
      expect(steps[2 * n]).toEqual({ type: 'cards', selector: { kind: 'numberIntro', number: n } })
      expect(steps[2 * n + 1]).toMatchObject({ type: 'quiz', generator: 'number-focus', from: n, to: n })
    }
    expect(steps.slice(22).map((s) => (s.type === 'quiz' ? s.generator : s.type))).toEqual(['number-hanzi', 'hanzi-pinyin'])
  })

  it('teaches 零 first (reading, writing, use) and blocks the next number until the answer is right', async () => {
    const user = userEvent.setup()
    localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
    render(
      <LearnerDataProvider>
        <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: ['/bai-hoc/s0-u6-l1'] })} />
      </LearnerDataProvider>,
    )
    await user.click(await screen.findByRole('button', { name: 'Bắt đầu' }))
    expect(screen.getByText('líng')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Cách đọc' })).toBeInTheDocument()
    expect(screen.getByText(/Thanh 2 \(âm thăng\)/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Cách viết · 13 nét/ })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Dùng trong thực tế' })).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument() // no full number table up front
    await user.click(screen.getByRole('button', { name: 'Tiếp tục' }))

    // Mastery question: "Chữ này là số mấy?" for 零.
    expect(screen.getByText('Chữ này là số mấy?')).toBeInTheDocument()
    const wrong = within(screen.getByRole('group')).getAllByRole('button').find((b) => !/^0/.test(b.textContent!.trim()))!
    await user.click(wrong)
    expect(screen.getByRole('button', { name: 'Tiếp tục' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Thử lại' }))
    await user.click(within(screen.getByRole('group')).getByRole('button', { name: /^0$/ }))
    expect(screen.getByRole('button', { name: 'Tiếp tục' })).toBeEnabled()
  })
})
