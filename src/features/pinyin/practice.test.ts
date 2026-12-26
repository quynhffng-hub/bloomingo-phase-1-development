import { describe, expect, it } from 'vitest'
import { createRng } from '@/features/lessons/quiz'
import { buildMixedQuestions, buildToneQuestions, stripTone, toneItems, toneOf } from './practice'

describe('tone helpers', () => {
  it('reads the tone number from a marked syllable, including ü', () => {
    expect(['mā', 'má', 'mǎ', 'mà', 'ma'].map(toneOf)).toEqual([1, 2, 3, 4, 0])
    expect(toneOf('lǜ')).toBe(4)
  })
  it('strips tone marks but keeps ü', () => {
    expect(stripTone('lǜ')).toBe('lü')
    expect(stripTone('jiǔ')).toBe('jiu')
    expect(stripTone('Zhōng')).toBe('Zhong')
  })
})

describe('tone practice', () => {
  it('uses only single-character, single-syllable items present in the data', () => {
    const items = toneItems()
    expect(items.length).toBeGreaterThanOrEqual(10)
    for (const it of items) {
      expect([...it.hanzi]).toHaveLength(1)
      expect(it.pinyin).not.toMatch(/\s/)
      expect(it.tone).toBe(toneOf(it.pinyin))
    }
    expect(items.find((i) => i.hanzi === '八')).toMatchObject({ pinyin: 'bā', tone: 1 })
  })

  it('marks the tone that the data gives as the correct answer', () => {
    for (const seed of [1, 2, 3]) {
      for (const q of buildToneQuestions(10, createRng(seed))) {
        const item = toneItems().find((i) => i.hanzi === q.promptZh)!
        expect(q.answerIndex).toBe(item.tone - 1)
        expect(q.options[q.answerIndex]).toContain(`Thanh ${item.tone}`)
        expect(q.prompt).toContain(stripTone(item.pinyin))
        // The prompt must not reveal the answer: it shows the syllable without its tone mark.
        expect(q.prompt).not.toContain(item.pinyin)
      }
    }
  })

  it('builds a 10-question mixed review from the Pinyin generators', () => {
    const qs = buildMixedQuestions(createRng(5))
    expect(qs).toHaveLength(10)
    for (const q of qs) expect(q.options[q.answerIndex]).toBeDefined()
  })
})
