import { hanziData, numbersData, pinyinData } from '@/data/content/foundations'
import { verifiedSampleIds, vocabulary } from '@/data/content/vocabulary'
import { toneOf } from '@/utils/pinyin'

/**
 * Character catalogue ("kho chữ") assembled ONLY from existing data:
 * single characters that have Hanzi + Pinyin + meaning somewhere in data/*.json.
 * Nothing here is new knowledge — it is an index over verified content.
 */
export interface WordRef {
  hanzi: string
  pinyin: string
  meaningVi: string | null
  /** True for items from data/hsk1_sample.json — project sample data not checked against the references. */
  unverified?: boolean
}
export interface SentenceRef {
  zh: string
  pinyin: string
  vi: string
  source: string
  /** True when the sentence was checked against HSK 3.1 / CC-CEDICT (data/vocabulary_stage0.json). */
  verified: boolean
}
export interface CharacterEntry {
  hanzi: string
  pinyin: string
  tone: number
  meanings: string[]
  words: WordRef[]
  sentences: SentenceRef[]
  radicalOf?: { forms: string[]; meaningVi: string }
  level: 'beginner' | 'advanced'
  sources: string[]
}

type Raw = { hanzi?: string | null; pinyin?: string | null; meaningVi?: string | null; level?: string; sources?: string[]; pendingReview?: boolean }

function collect(): Raw[] {
  const out: Raw[] = []
  const visit = (node: unknown) => {
    if (Array.isArray(node)) node.forEach(visit)
    else if (node && typeof node === 'object') {
      const o = node as Record<string, unknown>
      if (typeof o.hanzi === 'string' && typeof o.pinyin === 'string' && typeof o.meaningVi === 'string' && !o.pendingReview) out.push(o as Raw)
      Object.values(o).forEach(visit)
    }
  }
  visit([pinyinData, numbersData, hanziData])
  return out
}

/** Radicals that are also standalone characters, with their meaning from the radical cards. */
export const RADICAL_CHARACTERS = ['人', '口', '女', '子', '日', '月', '木', '水', '火', '土', '心', '手', '目', '言', '金', '食']

function build(): Map<string, CharacterEntry> {
  const raws = collect()
  const map = new Map<string, CharacterEntry>()
  const isHan = (s: string) => /^[㐀-鿿]+$/u.test(s)
  const add = (hanzi: string, pinyin: string, meaning: string, level: 'beginner' | 'advanced', sources: string[]) => {
    const e = map.get(hanzi)
    if (e) {
      if (!e.meanings.includes(meaning)) e.meanings.push(meaning)
      for (const s of sources) if (!e.sources.includes(s)) e.sources.push(s)
      if (level === 'beginner') e.level = 'beginner'
      return
    }
    map.set(hanzi, { hanzi, pinyin, tone: toneOf(pinyin), meanings: [meaning], words: [], sentences: [], level, sources: [...sources] })
  }
  for (const r of hanziData.radicalsLevel1) {
    if (!RADICAL_CHARACTERS.includes(r.radical) || !r.pinyin || !r.meaningVi || r.flags.length) continue
    add(r.radical, r.pinyin, r.meaningVi, 'beginner', r.sources)
    map.get(r.radical)!.radicalOf = { forms: r.forms, meaningVi: r.meaningVi }
  }
  for (const r of raws) {
    const hz = r.hanzi as string
    if ([...hz].length === 1 && isHan(hz) && !/\s/.test(r.pinyin as string)) add(hz, r.pinyin as string, r.meaningVi as string, r.level === 'advanced' ? 'advanced' : 'beginner', r.sources ?? [])
  }
  // words: multi-character entries that contain the character
  const words = raws.filter((r) => [...(r.hanzi as string)].length > 1 && isHan(r.hanzi as string))
  for (const e of map.values()) {
    const seen = new Set<string>()
    for (const w of words) {
      if (!(w.hanzi as string).includes(e.hanzi) || seen.has(w.hanzi as string)) continue
      seen.add(w.hanzi as string)
      e.words.push({ hanzi: w.hanzi as string, pinyin: w.pinyin as string, meaningVi: w.meaningVi ?? null })
    }
    for (const v of vocabulary) {
      if (v.simplified.includes(e.hanzi) && v.simplified !== e.hanzi && !seen.has(v.simplified)) {
        seen.add(v.simplified)
        e.words.push({ hanzi: v.simplified, pinyin: v.pinyin, meaningVi: v.meaningVi, unverified: !verifiedSampleIds.has(v.id) })
      }
      if (v.exampleZh.includes(e.hanzi)) e.sentences.push({ zh: v.exampleZh, pinyin: v.examplePinyin, vi: v.exampleVi, source: 'data/hsk1_sample.json', verified: verifiedSampleIds.has(v.id) })
    }
  }
  return map
}

export const characterIndex = build()
export const characters = [...characterIndex.values()]
export const beginnerCharacters = characters.filter((c) => c.level === 'beginner')
export const findCharacter = (hz: string) => characterIndex.get(hz)
