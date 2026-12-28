import { describe, expect, it } from 'vitest'
import { conversationLines } from './conversation'
import { hsk1Textbook, hsk2Textbook } from './hsk1Textbook'
import { stage2Lines } from './stage2Phrases'
import { smoothVi, viSmoothItems } from './viSmooth'

describe('smoothed Vietnamese translations', () => {
  const shown = new Map<string, { vi: string | null; viSource?: string }>()
  for (const [book, lessons] of [
    [1, hsk1Textbook],
    [2, hsk2Textbook],
  ] as const)
    for (const l of lessons) {
      l.texts.forEach((t) => t.lines.forEach((x, i) => shown.set(`hsk${book}:${l.lesson}-${t.n}-${i}`, x)))
      if (book === 1) l.sections.filter((s) => s.kind === 'classroom').forEach((s) => s.items.forEach((x, i) => shown.set(`class:${l.lesson}-${i}`, x)))
    }
  for (const x of [...stage2Lines, ...conversationLines]) shown.set(`onbu:${x.id}`, x)

  it('every entry names a real sentence, is applied, and keeps the source translation', () => {
    for (const [key, vi] of Object.entries(viSmoothItems)) {
      const line = shown.get(key)
      expect(line, key).toBeDefined()
      expect(line!.vi, key).toBe(vi)
      expect(line!.viSource, key).toBeTruthy()
      expect(line!.viSource).not.toBe(vi)
    }
  })

  it('leaves untouched sentences and other books as they are', () => {
    expect(hsk1Textbook[1]!.texts[1]!.lines[1]).toMatchObject({ zh: '不客气！', vi: 'Đừng khách sáo!' })
    expect(hsk1Textbook[1]!.texts[1]!.lines[1]!.viSource).toBeUndefined()
    expect(smoothVi('hsk1:99-1-0', { vi: 'x' })).toEqual({ vi: 'x' })
    expect(smoothVi('hsk1:1-1-0', { vi: null })).toEqual({ vi: null })
    expect(stage2Lines.find((l) => l.id === 'onbu-238')).toMatchObject({ vi: 'Bạn muốn uống cà phê hay trà?', viSource: 'Bạn muốn uống trà hay là café?' })
    // Style rules reach every "3000 câu" sentence.
    for (const l of [...stage2Lines, ...conversationLines]) expect(l.vi, l.id).not.toMatch(/\bcô ta\b|\bmầu\b|café/i)
  })
})

describe('lesson cards show which translations were smoothed', () => {
  it('a dialogue card lists the book wording of smoothed lines', async () => {
    const { resolveCards } = await import('@/features/lessons/content')
    const card = resolveCards({ kind: 'hsk1Dialogue', lesson: 8, book: 1 }).find((c) => c.id === 'hsk1-8-text-3')!
    expect(card.kind === 'dialogue' && card.lines.map((l) => l.meaningVi)).toContain('28 tệ.')
    expect(card.kind === 'dialogue' && card.footnote).toContain('Sách dịch: «28 đồng.»')
    const untouched = resolveCards({ kind: 'hsk1Dialogue', lesson: 2, book: 1 }).find((c) => c.id === 'hsk1-2-text-3')!
    expect(untouched.kind === 'dialogue' && untouched.footnote).toBeFalsy()
  })
})

describe('smoothed word meanings', () => {
  it('every entry matches a printed meaning and is applied everywhere that meaning appears', async () => {
    const { viSmoothWords } = await import('./viSmooth')
    const { hsk1Vocabulary } = await import('./vocabulary')
    const { hsk2Appendix } = await import('./hsk2Appendix')
    const words = [...hsk1Textbook, ...hsk2Textbook].flatMap((l) => l.texts.flatMap((t) => t.words))
    for (const [key, vi] of Object.entries(viSmoothWords)) {
      const [hanzi, printed] = key.split('|') as [string, string]
      const hits = [
        ...words.filter((w) => w.hanzi === hanzi && w.viSource === printed).map((w) => w.vi),
        ...hsk1Vocabulary.filter((w) => w.hanzi === hanzi && w.meaningViSource === printed).map((w) => w.meaningVi),
      ]
      expect(hits.length + hsk2Appendix.words.filter((w) => w.hanzi === hanzi && w.vi === vi).length, key).toBeGreaterThan(0)
      for (const h of hits) expect(h, key).toBe(vi)
      expect(vi).not.toBe(printed)
    }
    expect(hsk1Vocabulary.find((w) => w.hanzi === '白' || w.hanzi === '椅子')).toMatchObject({ meaningVi: 'ghế', meaningViSource: 'ghế dựa' })
    expect(words.find((w) => w.hanzi === '白')).toMatchObject({ vi: 'trắng', viSource: 'có màu trắng' })
    expect(words.find((w) => w.hanzi === '茶')!.viSource).toBeUndefined()
  })
})
