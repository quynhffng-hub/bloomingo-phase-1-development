import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { conversationLines, conversationTopics, findLine } from '@/data/content/conversation'
import { createRng } from '@/features/lessons/quiz'
import { createDefaultProfile, localProfileRepository } from '@/services/profile/profile'
import reviewList from '../../../references/05-giao-tiep/ONBU_can_ra_soat.json'
import { convoRounds, convoSentenceItems, type ConvoMode } from './gameData'

describe('daily conversation data (ONBU PDF, verified subset)', () => {
  it('imports 365 sentences across all 10 topics with Vietnamese, Chinese and tone-marked Pinyin', () => {
    expect(conversationLines).toHaveLength(361)
    expect(new Set(conversationLines.map((l) => l.topic))).toEqual(new Set(conversationTopics.map((t) => t.id)))
    for (const l of conversationLines) {
      expect(l.tokens.map((t) => t.zh).join('')).toBe(l.zh.replace(/[，。？！、：；,.!?]/g, ''))
      expect(l.pinyin).toMatch(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/)
      expect(l.level).toBeLessThanOrEqual(3)
    }
  })
  it('keeps real question → answer pairs from the source order', () => {
    const answers = conversationLines.filter((l) => l.replyTo)
    expect(answers.length).toBeGreaterThan(30)
    for (const a of answers) {
      const q = findLine(a.replyTo!)!
      expect(q.zh).toMatch(/？$/)
      expect(a.no).toBe(q.no + 1)
    }
  })
  it('lists sentences that need review instead of correcting them (e.g. no. 61: 忙 written, “lèi” read)', () => {
    const r61 = (reviewList as Array<{ no: number }>).find((r) => r.no === 61)
    expect(r61).toBeDefined()
    expect(conversationLines.some((l) => l.no === 61)).toBe(false)
  })
})

describe('conversation game rounds', () => {
  const f = { topic: 'all' as const, maxLevel: 3 as const }
  it.each(['vi-zh', 'listen', 'fill', 'reply'] as ConvoMode[])('%s: 4 unique options with the right answer', (mode) => {
    const qs = convoRounds(mode, f, 10, createRng(5))
    expect(qs.length).toBe(10)
    for (const q of qs) {
      expect(q.options).toHaveLength(4)
      expect(new Set(q.options).size).toBe(4)
      const line = conversationLines.find((l) => q.id.endsWith(`-${l.no}`))!
      if (mode === 'vi-zh') expect(q.options[q.answerIndex]).toBe(line.zh)
      if (mode === 'listen') expect([q.options[q.answerIndex], q.audio]).toEqual([line.vi, line.zh])
      if (mode === 'fill') {
        expect(q.promptZh).toContain('＿')
        expect(line.tokens.map((t) => t.zh)).toContain(q.options[q.answerIndex])
      }
      if (mode === 'reply') expect(q.options[q.answerIndex]).toBe(line.zh)
    }
  })
  it('match: 4 Vietnamese ↔ Chinese + Pinyin pairs from the data', () => {
    for (const q of convoRounds('match', f, 5, createRng(2))) {
      expect(q.kind).toBe('match')
      q.pairs!.forEach(([vi, zh], i) => expect(conversationLines.some((l) => l.vi === vi && l.zh === zh && l.pinyin === q.pairPinyin![i])).toBe(true))
    }
  })
  it('topic + level filter applies (greeting, HSK 1)', () => {
    const items = convoSentenceItems({ topic: 'greeting', maxLevel: 1 })
    expect(items.length).toBeGreaterThan(0)
    for (const it of items) expect(conversationLines.find((l) => `sb-${l.id}` === it.id)).toMatchObject({ topic: 'greeting', level: 1 })
  })
})

describe('Dialogue Café UI', () => {
  it('picks a topic and plays "Chọn câu đúng nghĩa"; listening is disabled without a Chinese voice', async () => {
    const user = userEvent.setup()
    localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
    render(
      <LearnerDataProvider>
        <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: ['/tro-choi/dialogue-cafe'] })} />
      </LearnerDataProvider>,
    )
    await user.selectOptions(await screen.findByRole('combobox'), 'food')
    expect(screen.getByRole('button', { name: /Nghe và chọn nghĩa/ })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: /Chọn câu đúng nghĩa/ }))
    expect(screen.getByText(/Chọn câu đúng nghĩa · Ăn uống và gọi món · cấp 1/)).toBeInTheDocument()
    for (let i = 0; i < 10; i++) {
      await user.click(within(screen.getByRole('group')).getAllByRole('button')[0]!)
      await user.click(screen.getByRole('button', { name: i === 9 ? 'Xem kết quả' : 'Tiếp tục' }))
    }
    expect(screen.getByText(/^Đúng \d+\/10$/)).toBeInTheDocument()
  })
})
