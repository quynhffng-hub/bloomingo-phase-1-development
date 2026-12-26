import { describe, expect, it } from 'vitest'
import { numbersData } from '@/data/content/foundations'
import { lessons } from '@/data/lessons/lessons'
import { buildQuiz, createRng, lifeSection } from '@/features/lessons/quiz'
import { buildRounds, compositionRule, FLASH_DECKS, isCorrectBuild, NUMBER_TILES, QUIZ_MODES } from './numbersPractice'

describe('numbers practice data', () => {
  it('uses 一…十 from the data as tiles', () => {
    expect(NUMBER_TILES.map((t) => t.hanzi).join('')).toBe('一二三四五六七八九十')
    expect(NUMBER_TILES[0]).toEqual({ hanzi: '一', pinyin: 'yī' })
  })

  it('picks the composition rule of the reference for each number', () => {
    expect(compositionRule(15)?.id).toBe('compose_11_19')
    expect(compositionRule(40)?.id).toBe('compose_tens')
    expect(compositionRule(28)?.id).toBe('compose_21_99')
  })

  it('builds rounds whose answers are the data Hanzi and can be assembled from the tiles', () => {
    const tiles = new Set(NUMBER_TILES.map((t) => t.hanzi))
    for (const r of buildRounds(8, createRng(3))) {
      expect(r.number).toBeGreaterThanOrEqual(11)
      expect(r.hanzi).toBe(numbersData.items[r.number]?.hanzi)
      for (const ch of r.hanzi) expect(tiles.has(ch)).toBe(true)
      expect(isCorrectBuild(r, [...r.hanzi])).toBe(true)
      expect(isCorrectBuild(r, ['十'])).toBe(false)
    }
  })

  it('builds every flashcard deck from data with Hanzi, Pinyin and meaning', () => {
    for (const deck of FLASH_DECKS) {
      const items = deck.items(createRng(1))
      expect(items.length).toBeGreaterThan(0)
      for (const it of items) expect(it.front && it.pinyin && it.meaningVi).toBeTruthy()
      expect(new Set(items.map((i) => i.id)).size).toBe(items.length)
    }
    expect(FLASH_DECKS.find((d) => d.id === '0-10')!.items(createRng(1))).toHaveLength(11)
  })

  it('builds quiz modes with valid answers', () => {
    for (const mode of QUIZ_MODES) {
      const qs = mode.build(createRng(9))
      expect(qs.length).toBeGreaterThanOrEqual(5)
      for (const q of qs) expect(q.options[q.answerIndex]).toBeDefined()
    }
  })

  it('life-pinyin only asks about the requested sections', () => {
    const qs = buildQuiz({ type: 'quiz', generator: 'life-pinyin', count: 10, sections: ['percent'] }, createRng(2))
    const allowed = new Set(lifeSection('percent').map((e) => e.hanzi))
    for (const q of qs) expect(allowed.has(q.promptZh!)).toBe(true)
  })

  it('splits daily-life numbers into small lessons covering every data section', () => {
    const u7 = lessons.filter((l) => l.unitId === 's0-u7').map((l) => l.title)
    expect(u7).toEqual(['Ghép số 11–99', 'Số lớn, số 0 và 两', 'Giờ và tuổi', 'Tiền và giá cả', 'Ngày tháng và đọc từng chữ số', 'Thập phân, phân số, phần trăm, số thứ tự', 'Ôn tập: Số đếm'])
  })
})
