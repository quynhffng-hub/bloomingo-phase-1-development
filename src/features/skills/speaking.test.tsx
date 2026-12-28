import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { textbookOf } from '@/data/content/hsk1Textbook'
import { createDefaultProfile, localProfileRepository } from '@/services/profile/profile'
import { clampIndex, parseText, shadowingTexts } from './shadowing'
import { BOOKS } from './textbookSkills'

function renderAt(path: string) {
  localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
  render(
    <LearnerDataProvider>
      <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: [path] })} />
    </LearnerDataProvider>,
  )
}

/** Minimal MediaRecorder stand-in: start() then stop() yields one chunk. */
class FakeRecorder {
  state = 'inactive'
  mimeType = 'audio/webm'
  ondataavailable: ((e: { data: Blob }) => void) | null = null
  onstop: (() => void) | null = null
  start() {
    this.state = 'recording'
  }
  stop() {
    this.state = 'inactive'
    this.ondataavailable?.({ data: new Blob(['x'], { type: 'audio/webm' }) })
    this.onstop?.()
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
  Reflect.deleteProperty(navigator, 'mediaDevices')
})

describe('shadowing data', () => {
  it('every lesson of every book gives its dialogue lines, unchanged, as sentences to repeat', () => {
    for (const { book } of BOOKS)
      for (const l of textbookOf(book)) {
        const texts = shadowingTexts(book, l.lesson)
        expect(texts.map((t) => t.sentences.map((s) => s.zh))).toEqual(l.texts.map((t) => t.lines.map((x) => x.zh)))
        for (const t of texts) expect(t.sentences.length, `HSK${book} bài ${l.lesson}`).toBeGreaterThan(0)
      }
    expect(shadowingTexts(4, 1)[0]!.audio).toMatch(/\.mp3$/)
    expect(shadowingTexts(1, 99)).toEqual([])
  })

  it('keeps text and sentence choices in range', () => {
    const texts = shadowingTexts(1, 1)
    expect(parseText('2', texts)).toBe(2)
    expect(parseText('x', texts)).toBe(texts[0]!.n)
    expect(clampIndex(-1, 5)).toBe(0)
    expect(clampIndex(9, 5)).toBe(4)
    expect(clampIndex(3, 0)).toBe(0)
  })
})

describe('Nói page', () => {
  it('steps through sentences; recording is disabled with a notice when the browser cannot record', async () => {
    renderAt('/hoc-tap/speaking?sach=1&bai=1')
    expect(await screen.findByRole('heading', { name: 'Nói' })).toBeInTheDocument()
    const first = textbookOf(1)[0]!.texts[0]!.lines
    expect(screen.getByText(/Câu 1\//)).toBeInTheDocument()
    expect(screen.getAllByText(first[0]!.zh).length).toBeGreaterThan(0)
    expect(screen.getByRole('button', { name: 'Ghi âm' })).toBeDisabled()
    expect(screen.getByRole('alert')).toHaveTextContent('không hỗ trợ ghi âm')
    expect(screen.getByRole('button', { name: /Câu trước/ })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: /Câu tiếp/ }))
    expect(screen.getByText(/Câu 2\//)).toBeInTheDocument()
  })

  it('records after the learner allows the microphone, then offers playback and marks the sentence', async () => {
    const stopTrack = vi.fn()
    vi.stubGlobal('MediaRecorder', FakeRecorder)
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: vi.fn(() => 'blob:rec'), revokeObjectURL: vi.fn() }))
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: vi.fn(async () => ({ getTracks: () => [{ stop: stopTrack }] })) } })
    renderAt('/hoc-tap/speaking?sach=4&bai=1')
    await userEvent.click(await screen.findByRole('button', { name: 'Ghi âm' }))
    expect(await screen.findByText(/Đang ghi âm/)).toBeInTheDocument()
    await act(async () => userEvent.click(screen.getByRole('button', { name: 'Dừng' })))
    expect(screen.getByLabelText('Nghe lại giọng bạn')).toHaveAttribute('src', 'blob:rec')
    expect(stopTrack).toHaveBeenCalled()
    expect(screen.getByRole('button', { name: /Mẫu rồi giọng bạn/ })).toBeEnabled()
    expect(screen.getByText('Đã ghi')).toBeInTheDocument()
    expect(screen.getByText(/Đã ghi âm 1\//)).toBeInTheDocument()
    expect(screen.getByLabelText(/File nghe: Bài khóa 1/)).toBeInTheDocument()
    // Moving on clears the recording.
    await userEvent.click(screen.getByRole('button', { name: /Câu tiếp/ }))
    expect(screen.queryByLabelText('Nghe lại giọng bạn')).not.toBeInTheDocument()
  })

  it('scores what the browser recognised against the sentence, character by character', async () => {
    const zh = textbookOf(1)[0]!.texts[0]!.lines[0]!.zh
    class FakeRecognition {
      lang = ''
      interimResults = false
      maxAlternatives = 1
      onresult: ((e: unknown) => void) | null = null
      onerror = null
      onend: (() => void) | null = null
      start() {
        // Best guess is wrong; the second alternative is the sentence without punctuation.
        const alts = [{ transcript: '错' }, { transcript: zh.replace(/[，。！？、]/g, '') }]
        setTimeout(() => {
          this.onresult?.({ results: [Object.assign(alts, { length: 2 })] })
          this.onend?.()
        })
      }
      abort() {}
    }
    vi.stubGlobal('webkitSpeechRecognition', FakeRecognition)
    renderAt('/hoc-tap/speaking?sach=1&bai=1')
    await userEvent.click(await screen.findByRole('button', { name: /Nói để chấm điểm/ }))
    expect(await screen.findByText('100')).toBeInTheDocument()
    expect(screen.getByText(/Rất tốt/)).toBeInTheDocument()
    expect(screen.getByText(/Điểm TB 100/)).toBeInTheDocument()
    expect(screen.getByText('100 điểm')).toBeInTheDocument()
  })

  it('says scoring needs another browser when speech recognition is missing', async () => {
    renderAt('/hoc-tap/speaking?sach=1&bai=1')
    expect(await screen.findByRole('button', { name: /Nói để chấm điểm/ })).toBeDisabled()
    expect(screen.getByText(/không có nhận dạng giọng nói/)).toBeInTheDocument()
  })

  it('explains how to allow the microphone when permission is refused', async () => {
    vi.stubGlobal('MediaRecorder', FakeRecorder)
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: vi.fn(async () => Promise.reject(Object.assign(new Error('no'), { name: 'NotAllowedError' }))) },
    })
    renderAt('/hoc-tap/speaking?sach=2&bai=3')
    await userEvent.click(await screen.findByRole('button', { name: 'Ghi âm' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('chưa cho phép dùng micro')
  })
})
