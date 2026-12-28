import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { SURVIVAL_SITUATIONS } from '@/data/content/survival'
import { findLearnModule } from '@/data/learn/modules'
import { createRng } from '@/features/lessons/quizCore'
import { createDefaultProfile, localProfileRepository } from '@/services/profile/profile'
import { situationPairs, situationSentences, survivalPractice } from './survivalPractice'

function renderAt(path: string) {
  localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
  render(
    <LearnerDataProvider>
      <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: [path] })} />
    </LearnerDataProvider>,
  )
}

afterEach(() => vi.unstubAllGlobals())

describe('survival practice', () => {
  it('the module is open', () => expect(findLearnModule('survival')?.status).toBe('available'))

  it('every situation gives questions in all four modes, answered from its own sentences', () => {
    for (const s of SURVIVAL_SITUATIONS) {
      const zh = new Set(situationSentences(s).map((l) => l.zh))
      const vi = new Set(situationSentences(s).map((l) => l.vi))
      expect(situationPairs(s).length, s.id).toBeGreaterThan(0)
      for (const o of survivalPractice(s)) {
        const qs = o.build(createRng(5))
        expect(qs.length, `${s.id} ${o.id}`).toBeGreaterThan(0)
        for (const q of qs) {
          const answer = q.options[q.answerIndex]!
          expect(zh.has(answer) || vi.has(answer), `${s.id} ${o.id} ${answer}`).toBe(true)
          expect(new Set(q.options).size).toBe(q.options.length)
        }
      }
    }
  })
})

describe('Tiếng Trung sinh tồn page', () => {
  it('lists the situations, opens one with sentences, dialogues and practice', async () => {
    renderAt('/hoc-tap/survival')
    for (const s of SURVIVAL_SITUATIONS) expect(await screen.findByText(s.titleVi)).toBeInTheDocument()
    await userEvent.click(screen.getByText('Cảm ơn và xin lỗi'))
    expect(screen.getByRole('heading', { name: 'Cảm ơn và xin lỗi' })).toBeInTheDocument()
    expect(screen.getByText('不客气！')).toBeInTheDocument()
    expect(screen.getByText('Đừng khách sáo!')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Ẩn nghĩa' }))
    expect(screen.queryByText('Đừng khách sáo!')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('tab', { name: /Hội thoại/ }))
    expect(screen.getByText('你打错了，我们这儿没有叫张欢的。')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('tab', { name: /Luyện tập/ }))
    await userEvent.click(screen.getByRole('button', { name: /Hiểu nghĩa câu/ }))
    expect(screen.getByText('Câu này có nghĩa là?')).toBeInTheDocument()
  })

  it('scores a spoken sentence with the browser speech recognition', async () => {
    class FakeRecognition {
      lang = ''
      interimResults = false
      maxAlternatives = 1
      onresult: ((e: unknown) => void) | null = null
      onerror = null
      onend: (() => void) | null = null
      start() {
        setTimeout(() => {
          this.onresult?.({ results: [Object.assign([{ transcript: '谢谢' }], { length: 1 })] })
          this.onend?.()
        })
      }
      abort() {}
    }
    vi.stubGlobal('webkitSpeechRecognition', FakeRecognition)
    renderAt('/hoc-tap/survival?tinh-huong=cam-on-xin-loi')
    await userEvent.click(await screen.findByRole('button', { name: 'Nói để chấm điểm: 谢谢！' }))
    expect(await screen.findByText('100')).toBeInTheDocument()
    expect(screen.getByText(/Rất tốt/)).toBeInTheDocument()
  })

  it('falls back to the list for an unknown situation', async () => {
    renderAt('/hoc-tap/survival?tinh-huong=khong-co')
    expect(await screen.findByText('Hỏi đường và đi lại')).toBeInTheDocument()
  })
})
