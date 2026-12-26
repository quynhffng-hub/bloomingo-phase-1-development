import { describe, expect, it } from 'vitest'
import hanziJson from '../../../data/hanzi_foundations.json'
import numbersJson from '../../../data/numbers_zh_vi.json'
import pinyinJson from '../../../data/pinyin_initials_finals.json'
import { hanziData, numbersData, pinyinData } from './foundations'

const ALL_JSON = [pinyinJson, numbersJson, hanziJson]
const HAN = /^[㐀-鿿\u{20000}-\u{2ffff}]+$/u
// Syllable boundaries in the data: spaces, apostrophes and punctuation.
const TONE_MARKS = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/

/** Walks any JSON value and collects objects that have `hanzi` + a pinyin field. */
function collectExamples(node: unknown, out: Array<{ hanzi: string; pinyin: string }> = []) {
  if (Array.isArray(node)) node.forEach((n) => collectExamples(n, out))
  else if (node && typeof node === 'object') {
    const obj = node as Record<string, unknown>
    const py = typeof obj.pinyin === 'string' ? obj.pinyin : typeof obj.pinyinCitation === 'string' ? obj.pinyinCitation : null
    if (typeof obj.hanzi === 'string' && py) out.push({ hanzi: obj.hanzi, pinyin: py })
    Object.values(obj).forEach((v) => collectExamples(v, out))
  }
  return out
}

const stripTones = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ü/g, 'u')

describe('foundation content data (data/*.json)', () => {
  it('passes schema validation, names the reference documents as source and keeps their citations', () => {
    for (const d of [pinyinData, numbersData, hanziData]) {
      expect(d.meta.review.status).toBe('source-reference')
      expect(d.meta.origin).toContain('PREP')
      expect(d.meta.origin).toContain('CGE')
    }
    expect(hanziData.meta.citations['REF-H']?.some((c) => c.includes('cge.edu.vn'))).toBe(true)
    expect(numbersData.meta.citations['REF-N']?.length).toBe(2)
  })

  it('contains no pending-review markers or teacher-review placeholders', () => {
    const text = JSON.stringify(ALL_JSON)
    for (const marker of ['Cần GV', 'CẦN KIỂM TRA', 'Nâng cao]']) expect(text).not.toContain(marker)
  })

  it('uses only simplified-script Han characters in hanzi fields (no traditional forms found in review)', () => {
    const banned = ['犖', '這', '們', '個', '來', '說', '學', '習', '書', '車', '門', '馬', '鳥', '魚', '貝', '頁', '見', '風', '飛', '國', '兩', '萬', '億']
    for (const { hanzi } of collectExamples(ALL_JSON)) for (const ch of banned) expect(hanzi).not.toContain(ch)
  })

  it('gives every single-character example one consistent reading across all files', () => {
    const readings = new Map<string, Set<string>>()
    for (const { hanzi, pinyin } of collectExamples(ALL_JSON)) {
      if (!HAN.test(hanzi) || [...hanzi].length !== 1) continue
      const set = readings.get(hanzi) ?? new Set<string>()
      set.add(pinyin.toLowerCase())
      readings.set(hanzi, set)
    }
    const conflicts = [...readings].filter(([, set]) => set.size > 1)
    expect(conflicts).toEqual([])
  })

  it('keeps multi-character words consistent with the single-character readings', () => {
    const single = new Map<string, string>()
    const examples = collectExamples(ALL_JSON)
    for (const { hanzi, pinyin } of examples) if ([...hanzi].length === 1 && HAN.test(hanzi)) single.set(hanzi, pinyin.toLowerCase())
    const problems: string[] = []
    for (const { hanzi, pinyin } of examples) {
      const chars = [...hanzi].filter((c) => HAN.test(c))
      if (chars.length < 2) continue
      const py = stripTones(pinyin.toLowerCase())
      for (const ch of chars) {
        const r = single.get(ch)
        // 一 and 不 change tone in context; compare without tone marks for every character.
        if (r && !py.includes(stripTones(r))) problems.push(`${hanzi} (${pinyin}) lacks ${ch}=${r}`)
      }
    }
    expect(problems).toEqual([])
  })

  it('writes Pinyin with tone marks (except neutral-tone syllables)', () => {
    // Neutral-tone particles carry no mark (Unihan kMandarin: 吗 ma, 了 le).
    const NEUTRAL = new Set(['吗', '了'])
    for (const { hanzi, pinyin } of collectExamples(ALL_JSON)) if (!NEUTRAL.has(hanzi)) expect(pinyin, hanzi).toMatch(TONE_MARKS)
  })
})

describe('numbers', () => {
  const HZ = ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十']
  const compose = (n: number) => {
    if (n <= 10) return HZ[n]
    const t = Math.floor(n / 10)
    const u = n % 10
    return (t === 1 ? '' : HZ[t]) + '十' + (u ? HZ[u] : '')
  }

  it('lists 0–99 in order with Hanzi that follow the composition rule from the reference', () => {
    expect(numbersData.items.map((i) => i.number)).toEqual(Array.from({ length: 100 }, (_, i) => i))
    for (const item of numbersData.items) expect(item.hanzi).toBe(compose(item.number))
  })

  it('uses an apostrophe before èr inside compound numbers', () => {
    expect(numbersData.items.find((i) => i.number === 12)?.pinyin).toBe("shí'èr")
    expect(numbersData.items.find((i) => i.number === 22)?.pinyin).toBe("èrshí'èr")
  })

  it('defines 亿 as one hundred million (trăm triệu), not "tỷ"', () => {
    const yi = numbersData.units.find((u) => u.hanzi === '亿')
    expect(yi?.value).toBe(100_000_000)
    expect(yi?.meaningVi).toBe('trăm triệu')
  })

  it('keeps the contradictory 一个人 example out and includes the date examples with joined month names (Q4)', () => {
    const hanzi = collectExamples(numbersJson).map((e) => e.hanzi)
    expect(hanzi).not.toContain('一个人')
    expect(hanzi).toContain('一点五')
    expect(numbersData.dates.examples.map((e) => e.pinyin)).toContain('èr líng líng sān nián sānyuè èr rì')
  })
})

describe('pinyin, tones and hanzi', () => {
  it('has 21 initials in 6 groups, 6 aspiration pairs and 36 finals', () => {
    expect(pinyinData.initials).toHaveLength(21)
    expect(new Set(pinyinData.initials.map((i) => i.group)).size).toBe(6)
    expect(pinyinData.initials.filter((i) => i.aspirated === true)).toHaveLength(6)
    for (const i of pinyinData.initials.filter((x) => x.aspirationPair)) {
      const pair = pinyinData.initials.find((x) => x.symbol === i.aspirationPair)
      expect(pair?.aspirationPair).toBe(i.symbol)
      expect(pair?.aspirated).toBe(!i.aspirated)
    }
    expect(pinyinData.finals).toHaveLength(36)
  })

  it('records tone contours 55, 35, 214, 51 and the original tones of sandhi examples', () => {
    expect(pinyinData.tones.map((t) => t.contour)).toEqual(['55', '35', '214', '51', null])
    for (const rule of pinyinData.toneSandhi.rules) {
      for (const e of rule.examples) {
        if (e.hanzi.startsWith('不')) expect(e.pinyinCitation.startsWith('bù')).toBe(true)
        if (e.hanzi.startsWith('一')) expect(e.pinyinCitation.startsWith('yī')).toBe(true)
      }
    }
  })

  it('has 8 basic strokes and 20 level-1 radicals; 艹 Pinyin stays empty until a source confirms it', () => {
    expect(hanziData.basicStrokes).toHaveLength(8)
    expect(hanziData.radicalsLevel1).toHaveLength(20)
    expect(hanziData.radicalsLevel1.find((r) => r.radical === '艹')?.pinyin).toBeNull()
  })
})
