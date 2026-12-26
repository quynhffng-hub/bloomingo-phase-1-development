import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { numbersData } from '@/data/content/foundations'
import { verifiedVocabulary } from '@/data/content/vocabulary'
import { findCharacter } from '@/features/hanzi/characters'
import { createRng } from '@/features/lessons/quiz'
import { createDefaultProfile, localProfileRepository } from '@/services/profile/profile'
import { stripTone } from '@/utils/pinyin'
import { detectiveCases, detectivePool, dialogueRounds, labTargets, numberDashRounds, pinyinLabRounds, sentenceItems, splitSyllable, toneGardenRounds } from './gameData'

const stored = () => JSON.parse(window.localStorage.getItem('bloomingo.progress.v1') ?? '{}')
function load(path: string) {
  localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
  render(
    <LearnerDataProvider>
      <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: [path] })} />
    </LearnerDataProvider>,
  )
}
async function answerAll(user: ReturnType<typeof userEvent.setup>, n: number) {
  for (let i = 0; i < n; i++) {
    await user.click(within(screen.getByRole('group')).getAllByRole('button')[0]!)
    await user.click(screen.getByRole('button', { name: i === n - 1 ? 'Xem kết quả' : 'Tiếp tục' }))
  }
}

describe('game rounds come from verified data', () => {
  const rng = () => createRng(9)
  it('Tone Garden: answer = tone of the catalogue Pinyin', () => {
    for (const q of toneGardenRounds(10, rng())) {
      const c = findCharacter(q.promptZh!)!
      expect(q.options[q.answerIndex]).toMatch(c.tone === 0 ? /Thanh nhẹ/ : new RegExp(`^Thanh ${c.tone} `))
      expect(q.prompt).toContain(stripTone(c.pinyin))
    }
  })
  it('Number Dash: every mode matches numbers_zh_vi.json', () => {
    for (const q of numberDashRounds('to-hanzi', 10, rng())) {
      const n = Number(/Số (\d+)/.exec(q.prompt)![1])
      expect(q.options[q.answerIndex]).toBe(numbersData.items[n]!.hanzi)
    }
    for (const q of numberDashRounds('to-number', 10, rng())) expect(numbersData.items[Number(q.options[q.answerIndex])]!.hanzi).toBe(q.promptZh)
  })
  it('Pinyin Lab: targets split into an initial and a final from the reference tables', () => {
    expect(labTargets.length).toBeGreaterThan(40)
    for (const t of labTargets) expect(t.initial + t.final).toBe(stripTone(t.char.pinyin.toLowerCase()))
    expect(splitSyllable('qù')).toBeNull() // ü written as u after q
    expect(splitSyllable('yī')).toBeNull() // zero initial
    for (const r of pinyinLabRounds(8, rng())) {
      expect(r.initialOptions).toContain(r.initial)
      expect(r.finalOptions).toContain(r.final)
    }
  })
  it('Sentence Builder: tiles rebuild the sourced sentence', () => {
    expect(sentenceItems.length).toBeGreaterThanOrEqual(8)
    for (const s of sentenceItems) expect(s.tokens.join('') + s.punct).toBe(s.zh)
  })
  it('Detective Bloom: the answer is a radical-card example with the stated meaning', () => {
    for (const c of detectiveCases(5, rng())) {
      expect(c.options).toContain(c.answer)
      expect(new Set(c.options).size).toBe(4)
      expect(detectivePool.some((e) => e.hanzi === c.answer && e.meaningVi === c.meaningVi && e.radical === c.radical)).toBe(true)
    }
  })
  it('Dialogue Café: the age answer comes from the reference dialogue; other answers are verified sentences', () => {
    const qs = dialogueRounds(rng())
    const age = qs.find((q) => q.id === 'dc-age')!
    expect(age.options[age.answerIndex]).toBe(numbersData.ageDialogue[1]!.hanzi)
    const known = new Set([...verifiedVocabulary.flatMap((v) => (v.example ? [v.example.zh] : [])), ...numbersData.ageDialogue.map((l) => l.hanzi), numbersData.dates.sentence.hanzi])
    for (const q of qs) expect(known.has(q.options[q.answerIndex]!)).toBe(true)
  })
})

describe('games are playable and record practice (no XP)', () => {
  it('Tone Garden', async () => {
    const user = userEvent.setup()
    load('/tro-choi/tone-garden')
    expect(await screen.findByRole('heading', { level: 1, name: 'Tone Garden' })).toBeInTheDocument()
    await answerAll(user, 10)
    expect(screen.getByText(/^Đúng \d+\/10$/)).toBeInTheDocument()
    expect(stored().practice.games.sessions).toBe(1)
    expect(stored().xp).toBe(0)
  })
  it('Number Dash (and the listen mode is disabled without a Chinese voice)', async () => {
    const user = userEvent.setup()
    load('/tro-choi/number-dash')
    expect(await screen.findByRole('button', { name: 'Nghe → số' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Số → chữ Hán' }))
    await answerAll(user, 10)
    expect(screen.getByText(/giây/)).toBeInTheDocument()
    expect(stored().practice.games.sessions).toBe(1)
  })
  it('Dialogue Café', async () => {
    const user = userEvent.setup()
    load('/tro-choi/dialogue-cafe')
    await user.click(await screen.findByRole('button', { name: /Câu chào hỏi bài U10/ }))
    const total = Number(/\/(\d+)/.exec((await screen.findByText(/^Câu 1\//)).textContent!)![1])
    await answerAll(user, total)
    expect(stored().practice.games.sessions).toBe(1)
  })
  it('Pinyin Lab: build the syllable, check, continue', async () => {
    const user = userEvent.setup()
    load('/tro-choi/pinyin-lab')
    for (let i = 0; i < 8; i++) {
      await user.click(within(await screen.findByRole('group', { name: 'Thanh mẫu' })).getAllByRole('button')[0]!)
      await user.click(within(screen.getByRole('group', { name: 'Vận mẫu' })).getAllByRole('button')[0]!)
      await user.click(screen.getByRole('button', { name: 'Kiểm tra' }))
      expect(screen.getByText(/^(Chính xác|Chưa đúng)/)).toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: 'Tiếp tục' }))
    }
    expect(screen.getByText(/^Đúng \d+\/8$/)).toBeInTheDocument()
    expect(stored().practice.games.sessions).toBe(1)
  })
  it('Sentence Builder: tapping tiles in the right order is correct', async () => {
    const user = userEvent.setup()
    load('/tro-choi/sentence-builder')
    await user.click(await screen.findByRole('button', { name: 'Chơi với câu đã học' }))
    for (let i = 0; i < 6; i++) {
      const vi = /“(.*)”/.exec((await screen.findByText(/^Xếp thành câu:/)).textContent!)![1]!
      const item = sentenceItems.find((s) => s.vi === vi)!
      const tiles = within(screen.getByRole('group', { name: 'Thẻ từ' }))
      for (const t of item.tokens) await user.click(tiles.getAllByRole('button', { name: t }).find((b) => !(b as HTMLButtonElement).disabled)!)
      await user.click(screen.getByRole('button', { name: 'Kiểm tra' }))
      expect(screen.getByText('Chính xác!')).toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: 'Tiếp tục' }))
    }
    expect(screen.getByText('Đúng 6/6')).toBeInTheDocument()
  })
  it('Detective Bloom: wrong guesses reveal clues; solving scores points', async () => {
    const user = userEvent.setup()
    load('/tro-choi/detective-bloom')
    for (let i = 0; i < 5; i++) {
      const group = within(await screen.findByRole('group', { name: 'Nghi phạm' }))
      // Try suspects until solved; each wrong guess reveals the next clue.
      for (const b of group.getAllByRole('button')) {
        if ((b as HTMLButtonElement).disabled) continue
        await user.click(b)
        if (screen.queryByText(/^Phá án!/)) break
      }
      await user.click(screen.getByRole('button', { name: 'Vụ tiếp theo' }))
    }
    expect(screen.getByText(/^Đúng \d+\/15$/)).toBeInTheDocument()
    expect(stored().practice.games.sessions).toBe(1)
  })
})
