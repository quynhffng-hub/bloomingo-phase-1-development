import { describe, expect, it } from 'vitest'
import { hsk3Textbook } from '@/data/content/hsk1Textbook'
import { hsk3Appendix } from '@/data/content/hsk3Appendix'
import { findLesson } from '@/data/lessons/lessons'
import { resolveCards } from './content'

const lessonWords = hsk3Textbook.flatMap((l) => l.texts.flatMap((t) => [...t.words, ...t.proper].map((w) => ({ hanzi: w.hanzi, lesson: l.lesson }))))
const key = (w: { hanzi: string; lesson: number }) => `${w.hanzi}@${w.lesson}`

describe('Giáo trình chuẩn HSK 3 appendix', () => {
  it('lists every lesson word exactly once, plus the two money words only the appendix prints', () => {
    const a = hsk3Appendix
    const listed = [...a.words, ...a.proper, ...a.supplementary].map(key)
    expect(new Set(listed).size).toBe(listed.length)
    const lesson = new Set(lessonWords.map(key))
    expect([...lesson].filter((k) => !listed.includes(k))).toEqual([])
    expect(listed.filter((k) => !lesson.has(k))).toEqual(['分@4', '角@4'])
    expect(a.meta.review.note).toMatch(/分 fēn .*角 jiǎo/)
  })
  it('keeps the printed Pinyin equal to the lessons, except the recorded variants', () => {
    const lessonPinyin = new Map<string, string>(hsk3Textbook.flatMap((l) => l.texts.flatMap((t) => [...t.words, ...t.proper].map((w) => [`${w.hanzi}@${l.lesson}`, w.pinyin] as const))))
    const differ = [...hsk3Appendix.words, ...hsk3Appendix.proper, ...hsk3Appendix.supplementary].filter((w) => lessonPinyin.has(key(w)) && lessonPinyin.get(key(w)) !== w.pinyin).map((w) => `${w.hanzi} ${w.pinyin}`)
    expect(differ).toEqual(['春(天) chūn (tiān)', '故事 gùshì', '聊天(儿) liáotiān (r)', '南(方) nán (fāng)', '夏(天) xià (tiān)'])
    for (const d of ['gùshì', 'liáotiān (r)']) expect(hsk3Appendix.meta.review.note).toContain(d)
  })
  it('never invents meanings for the extra words', () => {
    for (const w of hsk3Appendix.extra) expect(Object.keys(w).sort()).toEqual(['hanzi', 'learned', 'pinyin'])
    expect(hsk3Appendix.related.map((w) => w.hanzi)).toContain('中秋节')
  })
  it('the appendix lesson shows every part as tables citing the book page', () => {
    expect(findLesson('s3-u20-l6')!.steps).toEqual([{ type: 'cards', selector: { kind: 'hsk3Appendix' } }])
    const cards = resolveCards({ kind: 'hsk3Appendix' })
    expect(cards.every((c) => c.kind === 'table')).toBe(true)
    const rows = cards.flatMap((c) => (c.kind === 'table' && c.id.startsWith('hsk3-appendix-words') ? c.rows : []))
    expect(rows).toHaveLength(hsk3Appendix.words.length)
    for (const c of cards) expect(c.sources[0]).toMatch(/^GTC-HSK3 tr\.(19[4-9]|20[0-7])$/)
    expect(cards.map((c) => c.sources[0])).toContain('GTC-HSK3 tr.207')
  })
})
