import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { LearnerDataProvider } from '@/app/providers/LearnerDataProvider'
import { appRoutes } from '@/app/routes'
import { createDefaultProfile, localProfileRepository } from '@/services/profile/profile'
import { hsk1Vocabulary, hsk1VocabularyMeta } from '@/data/content/vocabulary'
import { hsk1LessonVocab, unverifiedSample, vocabLibrary } from './library'

function load(path: string) {
  localProfileRepository.save({ ...createDefaultProfile(), onboardingCompleted: true, onboardingCompletedAt: new Date().toISOString() })
  render(
    <LearnerDataProvider>
      <RouterProvider router={createMemoryRouter(appRoutes, { initialEntries: [path] })} />
    </LearnerDataProvider>,
  )
}

describe('Giáo trình chuẩn HSK 1 vocabulary', () => {
  it('has the 148 core words of lessons 1–15, each backed by the textbook and a dictionary', () => {
    const core = hsk1Vocabulary.filter((v) => v.kind === 'core')
    expect(core).toHaveLength(148)
    expect(new Set(core.map((v) => v.hanzi)).size).toBe(148)
    expect(new Set(core.map((v) => v.lesson))).toEqual(new Set(Array.from({ length: 15 }, (_, i) => i + 1)))
    for (const v of hsk1Vocabulary) {
      expect(v.sources[0]).toBe('GTC-HSK1')
      expect(v.sources.some((s) => s === 'CC-CEDICT' || s === 'HSK 3.1'), v.hanzi).toBe(true)
    }
    expect(hsk1VocabularyMeta.lessons).toHaveLength(15)
  })
  it('keeps the textbook spelling and uses the dictionary form only where the book shows sandhi / neutral tone', () => {
    const by = (h: string) => hsk1Vocabulary.find((v) => v.hanzi === h)!
    expect(by('不客气')).toMatchObject({ pinyin: 'bù kèqi', pinyinTextbook: 'bú kèqi' })
    expect(by('上')).toMatchObject({ pinyin: 'shàng', pinyinTextbook: 'shang' })
    expect(by('爱')).toMatchObject({ pinyin: 'ài', pinyinTextbook: 'ài', meaningVi: 'yêu, thích', lesson: 12 })
    expect(hsk1Vocabulary.filter((v) => v.pinyin !== v.pinyinTextbook).map((v) => v.hanzi).sort()).toEqual(['一点儿', '上', '不客气', '里'].sort())
  })
  it('is merged into the shared library without duplicates; textbook character names stay out', () => {
    expect(new Set(vocabLibrary.map((v) => v.id)).size).toBe(vocabLibrary.length)
    // Written forms with two readings, each with its own entry: HSK 2 长 cháng / zhǎng; HSK 3 adds 只 zhǐ / zhī, 还 huán (HSK 2 hái), 地 de (REF dì), 张 zhāng (measure word; HSK 1 张 Zhāng is a surname); HSK 4 adds 得 děi (HSK 2 得 de).
    const twice = vocabLibrary.filter((v) => vocabLibrary.some((x) => x !== v && x.hanzi === v.hanzi))
    expect(twice.map((v) => `${v.hanzi} ${v.pinyin}`).sort()).toEqual(['只 zhī', '只 zhǐ', '地 de', '地 dì', '还 hái', '还 huán', '长 cháng', '长 zhǎng', '张 Zhāng', '张 zhāng', '得 de', '得 děi'].sort())
    for (const v of hsk1Vocabulary) expect(vocabLibrary.find((x) => x.hanzi === v.hanzi)?.hsk1Lesson, v.hanzi).toBe(v.lesson)
    expect(vocabLibrary.some((v) => v.hanzi === '李月')).toBe(false)
    expect(hsk1LessonVocab(1).map((v) => v.hanzi).sort()).toEqual(['你', '好', '对不起', '没关系'].sort())
    expect(unverifiedSample.some((v) => v.simplified === '谢谢')).toBe(false)
  })
  it('flashcard tab offers a deck per textbook lesson', async () => {
    const user = userEvent.setup()
    load('/hoc-tap/vocabulary?tab=flashcard')
    await user.selectOptions(await screen.findByRole('combobox', { name: /Giáo trình chuẩn HSK 1/ }), '1')
    await user.click(screen.getByRole('button', { name: 'Học 4 thẻ' }))
    expect(screen.getByText('Thẻ 1/4')).toBeInTheDocument()
  })
  it('library can be filtered by textbook lesson', async () => {
    const user = userEvent.setup()
    load('/hoc-tap/vocabulary?unit=hsk1-8')
    const list = await screen.findByRole('list', { name: 'Danh sách từ vựng' })
    expect(within(list).getByText('茶')).toBeInTheDocument()
    expect(within(list).queryByText('对不起')).not.toBeInTheDocument()
    await user.selectOptions(screen.getByRole('combobox', { name: /Theo bài/ }), 'hsk1-1')
    expect(within(screen.getByRole('list', { name: 'Danh sách từ vựng' })).getByText('对不起')).toBeInTheDocument()
  })
})
