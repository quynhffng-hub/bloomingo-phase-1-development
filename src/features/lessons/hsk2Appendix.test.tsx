import { describe, expect, it } from 'vitest'
import { hsk2Textbook } from '@/data/content/hsk1Textbook'
import { hsk2Appendix } from '@/data/content/hsk2Appendix'
import { findLesson } from '@/data/lessons/lessons'
import { resolveCards } from './content'

const lessonWords = hsk2Textbook.flatMap((l) => l.texts.flatMap((t) => [...t.words, ...t.proper].map((w) => ({ hanzi: w.hanzi, lesson: l.lesson }))))
const key = (w: { hanzi: string; lesson: number }) => `${w.hanzi}@${w.lesson}`

describe('Giáo trình chuẩn HSK 2 appendix', () => {
  it('lists every lesson word exactly once, in the lesson where the book teaches it', () => {
    const a = hsk2Appendix
    const listed = [...a.words, ...a.proper, ...a.supplementary, ...a.related].map(key)
    expect(new Set(listed).size).toBe(listed.length)
    expect(new Set(listed)).toEqual(new Set(lessonWords.map(key)))
  })
  it('keeps the printed Pinyin of the word list equal to the lessons, except the recorded variants', () => {
    const lessonPinyin = new Map<string, string>(hsk2Textbook.flatMap((l) => l.texts.flatMap((t) => t.words.map((w) => [`${w.hanzi}@${l.lesson}`, w.pinyin] as const))))
    const differ = [...hsk2Appendix.words, ...hsk2Appendix.supplementary, ...hsk2Appendix.related].filter((w) => lessonPinyin.get(key(w)) !== w.pinyin).map((w) => w.hanzi)
    expect(differ).toEqual(['告诉']) // appendix prints gàosù, lesson 8 prints gàosu
    expect(hsk2Appendix.meta.review.note).toContain('gàosù')
    expect(hsk2Appendix.supplementary.find((w) => w.hanzi === '以后')?.correction).toMatch(/yǐhōu/)
  })
  it('has one character pair and one radical pair per lesson for the radicals, as printed', () => {
    expect(hsk2Appendix.radicals).toHaveLength(30)
    for (let n = 1; n <= 15; n++) expect(hsk2Appendix.radicals.filter((r) => r.lesson === n)).toHaveLength(2)
    expect(hsk2Appendix.characters.map((c) => c.hanzi).join('')).toBe('也干出门斤两白长丈夫乐为牛瓜')
  })
  it('never invents Pinyin or meanings for the extra words', () => {
    for (const w of hsk2Appendix.extra) expect(Object.keys(w).sort()).toEqual(['hanzi', 'learned', 'pinyin'])
    expect(hsk2Appendix.extra.filter((w) => w.pinyin === null).map((w) => w.hanzi)).toEqual(['鸡蛋面', '面馆儿', '哪边', '听歌'])
  })
  it('the appendix lesson shows every part as tables citing the book page', () => {
    expect(findLesson('s2-u15-l7')!.steps).toEqual([{ type: 'cards', selector: { kind: 'hsk2Appendix' } }])
    const cards = resolveCards({ kind: 'hsk2Appendix' })
    expect(cards.every((c) => c.kind === 'table')).toBe(true)
    const rows = cards.flatMap((c) => (c.kind === 'table' && c.id.startsWith('hsk2-appendix-words') ? c.rows : []))
    expect(rows).toHaveLength(hsk2Appendix.words.length)
    expect(cards.map((c) => c.sources[0])).toContain('GTC-HSK2 tr.143')
    for (const c of cards) expect(c.sources[0]).toMatch(/^GTC-HSK2 tr\.1(3[5-9]|4[0-3])$/)
  })
})
