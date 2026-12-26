import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { conversationLines } from '@/data/content/conversation'
import { convoRounds, dialogueRounds, numberDashRounds, tokenPinyin } from '@/features/games/gameData'
import { createRng } from '@/features/lessons/quiz'
import { numbersData } from '@/data/content/foundations'
import { createDefaultProfile, localProfileRepository, type LearnerProfile } from '@/services/profile/profile'
import { PINYIN_PREF_KEY, recordFlashcardMarkForTest } from './testUtils'

function load(path: string, level: LearnerProfile['currentLevel'] = null) {
  localProfileRepository.save({ ...createDefaultProfile(), currentLevel: level, onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
  render(
    <LearnerDataProvider>
      <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: [path] })} />
    </LearnerDataProvider>,
  )
}

describe('Pinyin under Chinese answer options comes from the same data record', () => {
  const f = { topic: 'all' as const, maxLevel: 3 as const }
  it('sentence options (choose Chinese, situational reply)', () => {
    for (const mode of ['vi-zh', 'reply'] as const)
      for (const q of convoRounds(mode, f, 10, createRng(3)))
        q.options.forEach((o, i) => {
          const line = conversationLines.find((l) => l.zh === o)!
          expect(q.optionNotes![i]).toEqual({ pinyin: line.pinyin, vi: line.vi })
        })
  })
  it('fill-in words: the answer keeps its Pinyin from the sentence; distractors have one unambiguous reading', () => {
    for (const q of convoRounds('fill', f, 10, createRng(4))) {
      const line = conversationLines.find((l) => `cf-${l.no}` === q.id)!
      const answer = q.options[q.answerIndex]!
      expect(line.tokens.some((t) => t.zh === answer && t.pinyin === q.optionNotes![q.answerIndex]!.pinyin)).toBe(true)
      q.options.forEach((o, i) => i !== q.answerIndex && expect(q.optionNotes![i]!.pinyin).toBe(tokenPinyin(o)))
      expect(q.promptPinyin).toContain('＿＿')
    }
  })
  it('lesson sentences and numbers', () => {
    for (const q of dialogueRounds(createRng(1))) expect(q.optionNotes!.every((n) => n?.pinyin)).toBe(true)
    for (const q of numberDashRounds('to-hanzi', 10, createRng(1)))
      q.options.forEach((o, i) => expect(q.optionNotes![i]!.pinyin).toBe(numbersData.items.find((n) => n.hanzi === o)!.pinyin))
  })
})

describe('Hiện / Ẩn Pinyin', () => {
  it('is on by default for beginners; one choice applies to games and lessons and is saved', async () => {
    const user = userEvent.setup()
    load('/tro-choi/dialogue-cafe')
    await user.click(await screen.findByRole('button', { name: /Chọn câu đúng nghĩa/ }))
    const group = screen.getByRole('group')
    const first = within(group).getAllByRole('button')[0]!
    const zh = first.querySelector('[lang="zh-CN"]')!.textContent!
    const line = conversationLines.find((l) => l.zh === zh)!
    expect(within(first).getByText(line.pinyin)).toBeInTheDocument()
    expect(within(first).queryByText(line.vi)).not.toBeInTheDocument()
    await user.click(first)
    expect(within(first).getByText(line.vi)).toBeInTheDocument() // meaning after answering
    await user.click(screen.getByRole('button', { name: 'Ẩn Pinyin' }))
    expect(within(first).queryByText(line.pinyin)).not.toBeInTheDocument()
    expect(JSON.parse(window.localStorage.getItem(PINYIN_PREF_KEY)!)).toEqual({ version: 1, showPinyin: false })
    expect(screen.getByRole('button', { name: 'Hiện Pinyin' })).toHaveAttribute('aria-pressed', 'false')
  })
  it('is off by default for learners who studied before; can be turned on in a lesson', async () => {
    const user = userEvent.setup()
    load('/bai-hoc/s0-u10-l1', 'studied-before')
    await user.click(await screen.findByRole('button', { name: 'Bắt đầu' }))
    expect(screen.queryByText('nǐ hǎo')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Hiện Pinyin' }))
    expect(screen.getAllByText(/nǐ ?hǎo/i).length).toBeGreaterThan(0)
  })
  it('flashcard marks: "Cần ôn lại" is saved and "Đã nhớ" removes it', () => {
    const p = recordFlashcardMarkForTest()
    expect(p.reviewLaterIds).toEqual([])
    expect(p.learnedWordIds).toEqual(['vocab:你好'])
  })
})
