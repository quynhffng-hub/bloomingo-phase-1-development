import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { conversationLines, findLine } from '@/data/content/conversation'
import { createRng } from '@/features/lessons/quiz'
import { createDefaultProfile, localProfileRepository } from '@/services/profile/profile'
import { aiTurn, checkAiTutor, compareWithModel, SCRIPTED_SCENARIOS, scenarioPairs, scenarioScript, summarizeScripted, type ChatMessage } from './tutor'

const model = conversationLines.find((l) => l.zh === '我坐飞机去。')!

describe('scripted tutor (verified ONBU pairs)', () => {
  it('every scenario has enough verified question → answer pairs for a multi-turn chat', () => {
    for (const s of SCRIPTED_SCENARIOS) {
      const pairs = scenarioPairs(s)
      expect(pairs.length).toBeGreaterThanOrEqual(5)
      for (const p of pairs) expect(findLine(p.answer.replyTo!)).toBe(p.question)
      expect(scenarioScript(s, createRng(1))).toHaveLength(pairs.length)
    }
  })
  it('compares a reply with the model answer without claiming grammar checking', () => {
    expect(compareWithModel('我坐飞机去', model)).toMatchObject({ level: 'match', better: null, grammarChecked: false })
    const missing = compareWithModel('我去', model)
    expect(missing.missing.map((t) => t.zh)).toEqual(expect.arrayContaining(['坐', '飞机']))
    expect(missing.better).toMatchObject({ zh: model.zh, pinyin: model.pinyin, vi: model.vi })
    expect(compareWithModel('我去坐飞机', model).notes[0]).toMatch(/thứ tự/)
    expect(compareWithModel('wo qu', model).level).toBe('not-chinese')
  })
  it('summary is built only from the conversation (turns, mistakes, sentences to remember)', () => {
    const msgs: ChatMessage[] = [
      { id: '1', role: 'learner', text: '我坐飞机去', feedback: compareWithModel('我坐飞机去', model) },
      { id: '2', role: 'learner', text: '我去', feedback: compareWithModel('我去', model) },
    ]
    const s = summarizeScripted(msgs, [])
    expect(s.turns).toBe(2)
    expect(s.commonMistakes.join(' ')).toMatch(/飞机/)
    expect(s.keySentences[0]!.zh).toBe(model.zh)
    expect(s.newWords.map((w) => w.zh)).toContain('飞机')
    expect(s.basis).toMatch(/không phải chấm ngữ pháp bằng AI/)
  })
})

describe('AI tutor client', () => {
  it('reports "not connected" when no server answers — never fakes AI', async () => {
    expect(await checkAiTutor((() => Promise.reject(new Error('offline'))) as typeof fetch)).toMatchObject({ available: false })
    expect(await checkAiTutor((async () => new Response('', { status: 404 })) as typeof fetch)).toMatchObject({ available: false })
  })
  it('validates server replies', async () => {
    const ok = { feedback: null, reply: { zh: '你好！', pinyin: 'Nǐ hǎo!', vi: 'Xin chào!' }, suggestions: [] }
    const f = (async () => new Response(JSON.stringify(ok), { status: 200 })) as typeof fetch
    expect(await aiTurn({ action: 'start', topic: 'lam-quen', level: 1, history: [] }, f)).toEqual(ok)
    const bad = (async () => new Response('{"reply":1}', { status: 200 })) as typeof fetch
    await expect(aiTurn({ action: 'start', topic: 'lam-quen', level: 1, history: [] }, bad)).rejects.toThrow(/định dạng/)
  })
})

describe('Trò chuyện cùng Tiểu Ái (Dialogue Café)', () => {
  it('runs a multi-turn scripted chat with feedback, continues past the first round and ends with a summary', async () => {
    const user = userEvent.setup()
    localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
    render(
      <LearnerDataProvider>
        <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: ['/tro-choi/dialogue-cafe'] })} />
      </LearnerDataProvider>,
    )
    await user.click(await screen.findByRole('button', { name: /Trò chuyện cùng Tiểu Ái/ }))
    expect(await screen.findByText(/Bloomingo không giả lập AI khi chưa kết nối/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Gọi món' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: /Trường học và học tập/ }))
    const log = screen.getByRole('list', { name: 'Cuộc trò chuyện' })
    // Turn 1: typed reply (not Chinese) → gentle note + model answer; turns 2–5 via suggestions.
    await user.type(screen.getByLabelText(/Câu trả lời của bạn/), 'xin chao')
    await user.click(screen.getByRole('button', { name: 'Gửi' }))
    expect(within(log).getByText(/Hãy trả lời bằng chữ Hán/)).toBeInTheDocument()
    for (let i = 0; i < 4; i++) {
      await user.click(screen.getByRole('button', { name: 'Gợi ý trả lời' }))
      await user.click(within(screen.getByRole('list', { name: 'Câu gợi ý' })).getAllByRole('button')[0]!)
    }
    expect(screen.getByText('Lượt 5/5')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Trò chuyện tiếp/ }))
    await user.click(screen.getByRole('button', { name: 'Gợi ý trả lời' }))
    await user.click(within(screen.getByRole('list', { name: 'Câu gợi ý' })).getAllByRole('button')[0]!)
    expect(screen.getByText(/^Lượt 6\//)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Kết thúc và tổng kết' }))
    const summary = screen.getByRole('region', { name: 'Tổng kết hội thoại' })
    expect(within(summary).getByText('6')).toBeInTheDocument()
    expect(within(summary).getByText('Những câu nên ghi nhớ')).toBeInTheDocument()
  })
})

describe('role-play with Giáo trình chuẩn HSK 1 dialogues', () => {
  it('builds A → B turns in book order, with model answers taken verbatim from the textbook', async () => {
    const { textbookScript, TEXTBOOK_SCENARIOS } = await import('./tutor')
    const { textbookLesson } = await import('@/data/content/hsk1Textbook')
    expect(TEXTBOOK_SCENARIOS).toHaveLength(15)
    for (const s of TEXTBOOK_SCENARIOS) expect(textbookScript(s.lesson).length, s.id).toBeGreaterThan(0)
    const t13 = textbookScript(13)
    const lines = textbookLesson(13)!.texts[0]!.lines
    expect(t13[0]).toMatchObject({ question: { zh: lines[0]!.zh, pinyin: lines[0]!.pinyin }, answer: { zh: lines[1]!.zh, vi: lines[1]!.vi } })
    expect(compareWithModel('我在看书呢', t13[0]!.answer).level).toBe('match')
    expect(compareWithModel('我看书', t13[0]!.answer).missing.map((m) => m.zh)).toContain('在')
  })

  it('plays a textbook role-play to the end from the Dialogue Café', async () => {
    const user = userEvent.setup()
    localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
    render(
      <LearnerDataProvider>
        <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: ['/tro-choi/dialogue-cafe'] })} />
      </LearnerDataProvider>,
    )
    await user.click(await screen.findByRole('button', { name: /Trò chuyện cùng Tiểu Ái/ }))
    await user.selectOptions(await screen.findByLabelText('Chọn bài'), 'hsk1-1')
    await user.click(screen.getByRole('button', { name: 'Bắt đầu đóng vai' }))
    const log = screen.getByRole('list', { name: 'Cuộc trò chuyện' })
    expect(within(log).getByText(/Bài 1: Chào anh! \(Giáo trình chuẩn HSK 1\)/)).toBeInTheDocument()
    await user.type(screen.getByLabelText(/Câu trả lời của bạn/), '你好！')
    await user.click(screen.getByRole('button', { name: 'Gửi' }))
    expect(within(log).getByText('Giống câu mẫu. Rất tốt!')).toBeInTheDocument()
    expect(screen.getByText('Lượt 1/3')).toBeInTheDocument()
  })
})
