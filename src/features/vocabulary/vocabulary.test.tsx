import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { buildQuiz, createRng } from '@/features/lessons/quiz'
import { createDefaultProfile, localProfileRepository } from '@/services/profile/profile'
import { unverifiedSample, vocabLibrary } from './library'

function load(path: string) {
  localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
  render(
    <LearnerDataProvider>
      <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: [path] })} />
    </LearnerDataProvider>,
  )
}
const stored = () => JSON.parse(window.localStorage.getItem('bloomingo.progress.v1') ?? '{}')

describe('shared vocabulary library (index over sourced data)', () => {
  it('every entry has Hanzi, Pinyin, meaning and a reference citation; ids are unique', () => {
    expect(vocabLibrary.length).toBeGreaterThan(150)
    expect(new Set(vocabLibrary.map((v) => v.id)).size).toBe(vocabLibrary.length)
    for (const v of vocabLibrary) {
      // Giáo trình chuẩn HSK 3 keeps printed forms with optional parts or pattern gaps, e.g. 南(方), 不但……而且…….
      if (v.sources.some((s) => s.startsWith('GTC-HSK3'))) expect(v.hanzi).toMatch(/^\p{Script=Han}+(?:\(\p{Script=Han}+\)|……\p{Script=Han}*)*$/u)
      else expect(v.hanzi).toMatch(/^\p{Script=Han}+$/u)
      expect(v.pinyin.trim()).not.toBe('')
      expect(v.meaningVi.trim()).not.toBe('')
      // A reference page, a user approval, ≥2 dictionary sources (verified Stage 0 vocabulary),
      // or a Giáo trình chuẩn HSK 1/2/3 word list plus at least one dictionary.
      const dict = v.sources.filter((s) => /^(HSK|CC-CEDICT|UNIHAN)/.test(s)).length
      const textbook = v.sources.some((s) => /^GTC-HSK[1234]\b/.test(s)) && dict >= 1
      expect(v.sources.some((s) => /^REF-[PTNH]\b|^Người dùng duyệt/.test(s)) || dict >= 2 || textbook, v.hanzi).toBe(true)
    }
  })
  it('contains words from the references and excludes the unverified project sample', () => {
    const words = vocabLibrary.filter((v) => v.category === 'word').map((v) => v.hanzi)
    expect(words).toEqual(expect.arrayContaining(['苹果', '手机', '火车', '中国']))
    expect(unverifiedSample).toEqual([])
    expect(words).toEqual(expect.arrayContaining(['你好', '谢谢', '再见', '普通话', '拼音']))
  })
  it('quiz generators use library answers with unique options', () => {
    for (const generator of ['vocab-meaning', 'meaning-vocab', 'vocab-pinyin'] as const) {
      const qs = buildQuiz({ type: 'quiz', generator, count: 10 }, createRng(11))
      expect(qs).toHaveLength(10)
      for (const q of qs) {
        expect(new Set(q.options).size).toBe(q.options.length)
        const hanzi = generator === 'meaning-vocab' ? q.options[q.answerIndex]! : q.promptZh!
        const v = vocabLibrary.find((x) => x.hanzi === hanzi)!
        expect(q.options[q.answerIndex]).toBe(generator === 'vocab-meaning' ? v.meaningVi : generator === 'vocab-pinyin' ? v.pinyin : v.hanzi)
      }
    }
  })
})

describe('Vocabulary studio', () => {
  it('searches and filters the library; shows the unverified sample separately', async () => {
    const user = userEvent.setup()
    load('/hoc-tap/vocabulary')
    expect(await screen.findByRole('heading', { level: 1, name: 'Từ vựng' })).toBeInTheDocument()
    await user.type(screen.getByRole('searchbox'), 'shouji')
    const list = screen.getByRole('list', { name: 'Danh sách từ vựng' })
    expect(within(list).getByText('手机')).toBeInTheDocument()
    expect(within(list).getByText('điện thoại di động')).toBeInTheDocument()
    await user.clear(screen.getByRole('searchbox'))
    await user.click(screen.getByRole('button', { name: 'Từ' }))
    expect(within(screen.getByRole('list', { name: 'Danh sách từ vựng' })).getAllByRole('listitem')).toHaveLength(vocabLibrary.filter((v) => v.category === 'word').length)
    // All 8 hsk1_sample items were verified (HSK 3.1 + CC-CEDICT), so no unverified section remains.
    expect(screen.queryByText(/chưa đối chiếu nguồn \(/)).not.toBeInTheDocument()
  })

  it('flashcard "Đã nhớ" → learned words + scheduled review; review tab shows nothing due today', async () => {
    const user = userEvent.setup()
    load('/hoc-tap/vocabulary?tab=flashcard')
    await user.click(await screen.findByRole('button', { name: /^Từ\b/ }))
    const total = Number(/\/(\d+)/.exec(screen.getByText(/^Thẻ 1\//).textContent!)![1])
    for (let i = 0; i < total; i++) {
      await user.click(screen.getByRole('button', { name: /Lật thẻ/ }))
      await user.click(screen.getByRole('button', { name: i < 3 ? 'Đã nhớ' : 'Chưa nhớ' }))
    }
    const p = stored()
    expect(p.learnedWordIds).toHaveLength(3)
    expect(Object.keys(p.reviews)).toEqual(p.learnedWordIds)
    expect(p.learnedWordIds.every((id: string) => id.startsWith('vocab:'))).toBe(true)
    await user.click(screen.getByRole('tab', { name: /Ôn tập/ }))
    expect(screen.getByText(/Hôm nay không có mục đến hạn ôn. Đang theo dõi 3 mục/)).toBeInTheDocument()
  })

  it('reviews due items and moves them to the next box', async () => {
    const user = userEvent.setup()
    const past = new Date(Date.now() - 60_000).toISOString()
    window.localStorage.setItem(
      'bloomingo.progress.v1',
      JSON.stringify({
        version: 2, completedLessonIds: [], xp: 0, learnedWordIds: ['vocab:手机', 'hanzi:人'], lessonResults: {}, practice: {},
        reviews: { 'vocab:手机': { box: 1, due: past, lastReviewedAt: null, correct: 0, wrong: 0 }, 'hanzi:人': { box: 2, due: past, lastReviewedAt: null, correct: 1, wrong: 0 } },
        placement: null,
      }),
    )
    load('/hoc-tap/vocabulary?tab=on-tap')
    expect(await screen.findByText('2 mục đến hạn ôn')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Bắt đầu ôn tập' }))
    for (const remembered of [true, false]) {
      await user.click(screen.getByRole('button', { name: /Lật thẻ/ }))
      await user.click(screen.getByRole('button', { name: remembered ? 'Nhớ' : 'Quên' }))
    }
    expect(screen.getByText('Nhớ 1/2 mục')).toBeInTheDocument()
    const r = stored().reviews
    expect([r['vocab:手机'].box, r['hanzi:人'].box].sort()).toEqual([1, 2])
    expect(stored().xp).toBe(0)
  })
})

describe('unit vocabulary (U1–U10)', () => {
  it('every Stage 0 unit has vocabulary derived from its lessons or verified data', async () => {
    const { unitVocabulary } = await import('./unitVocab')
    for (let u = 1; u <= 10; u++) expect(unitVocabulary(`s0-u${u}`).length, `s0-u${u}`).toBeGreaterThan(0)
    expect(unitVocabulary('s0-u10').map((v) => v.hanzi)).toEqual(expect.arrayContaining(['你好', '谢谢', '再见', '我', '你', '是']))
    expect(unitVocabulary('s0-u4').map((v) => v.hanzi)).toEqual(expect.arrayContaining(['妈', '麻', '马', '骂']))
  })

  it('roadmap links each unit to its vocabulary; the library filters by unit', async () => {
    const user = userEvent.setup()
    load('/lo-trinh')
    const link = (await screen.findAllByRole('link', { name: /Từ vựng của bài/ })).find((a) => a.getAttribute('href')?.endsWith('unit=s0-u10'))!
    await user.click(link)
    const list = await screen.findByRole('list', { name: 'Danh sách từ vựng' })
    expect(within(list).getByText('xin chào')).toBeInTheDocument()
    expect(within(list).getByText('Xin chào!', { exact: false })).toBeInTheDocument()
    expect(screen.getByRole('combobox')).toHaveValue('s0-u10')
  })
})
