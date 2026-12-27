import { hanziData, numbersData, pinyinData } from '@/data/content/foundations'
import { hsk1Vocabulary, verifiedSampleIds, verifiedVocabulary, vocabulary as projectSample, type VocabItem } from '@/data/content/vocabulary'
import { hsk2Textbook, hsk3Textbook, hsk4Textbook } from '@/data/content/hsk1Textbook'
import { beginnerCharacters } from '@/features/hanzi/characters'

/**
 * Shared vocabulary library — an index over content that already exists in data/*.json and carries
 * reference citations. Nothing is added here:
 *  - `character`: single characters from the Hanzi catalogue (features/hanzi/characters.ts);
 *  - `word`: multi-character words found in the Pinyin / Hanzi references;
 *  - `number-phrase`: number expressions from the Numbers reference (time, money, age…).
 * Items inside an object with an open flag, `pendingReview` items and items without a meaning are skipped.
 *  - verified Stage 0 vocabulary (data/vocabulary_stage0.json: U1 terms, U10 greetings), each checked
 *    against at least two of HSK 3.1 / CC-CEDICT / Unihan.
 *  - Giáo trình chuẩn HSK 1 vocabulary (data/vocabulary_hsk1.json): textbook table, Pinyin cross-checked with CC-CEDICT / HSK 3.1.
 *  - Giáo trình chuẩn HSK 2 new words (data/hsk2_textbook.json, 生词 of each text; Pinyin aligned with CC-CEDICT), unit `s2-uN`.
 *  - Giáo trình chuẩn HSK 3 new words (data/hsk3_textbook.json, same rules), unit `s3-uN`. Printed forms are kept, e.g. 南(方).
 *  - Giáo trình chuẩn HSK 4 Tập 1 new words (data/hsk4_textbook.json, same rules), unit `s4-uN`.
 * hsk1_sample items that were not verified stay out of flashcards, quizzes and review (`unverifiedSample`).
 */
export type VocabCategory = 'character' | 'word' | 'number-phrase'
export const CATEGORY_LABEL: Record<VocabCategory, string> = { character: 'Chữ đơn', word: 'Từ', 'number-phrase': 'Cụm số trong đời sống' }

export interface VocabEntry {
  /** Stable id used in progress (learned words, review): `vocab:<hanzi>`; characters keep `hanzi:<char>`. */
  id: string
  hanzi: string
  pinyin: string
  meaningVi: string
  category: VocabCategory
  sources: string[]
  /** Curriculum units this item is taught in (explicit for verified vocabulary; see unitVocab.ts for lesson content). */
  unitIds: string[]
  example?: { zh: string; pinyin: string; vi: string }
  /** Lesson (1–15) of Giáo trình chuẩn HSK 1 that introduces this word. */
  hsk1Lesson?: number
  /** Lesson (1–15) of Giáo trình chuẩn HSK 2 that introduces this word. */
  hsk2Lesson?: number
  /** Lesson (1–20) of Giáo trình chuẩn HSK 3 that introduces this word. */
  hsk3Lesson?: number
  /** Lesson (1–10) of Giáo trình chuẩn HSK 4 Tập 1 that introduces this word. */
  hsk4Lesson?: number
  /** Word class as abbreviated in the textbook (dt., đgt., …). */
  partOfSpeech?: string
}

export const vocabId = (hanzi: string) => `vocab:${hanzi}`
const HAN = /^[㐀-鿿]{2,}$/u

type Raw = { hanzi?: unknown; pinyin?: unknown; pinyinCitation?: unknown; meaningVi?: unknown; sources?: unknown; pendingReview?: unknown; flags?: unknown }

function collectWords(): VocabEntry[] {
  const out = new Map<string, VocabEntry>()
  const visit = (node: unknown, category: VocabCategory) => {
    if (Array.isArray(node)) return node.forEach((n) => visit(n, category))
    if (!node || typeof node !== 'object') return
    const o = node as Raw & Record<string, unknown>
    if (o.pendingReview) return
    if (Array.isArray(o.flags) && o.flags.length > 0) return
    // Dictionary (citation) Pinyin is preferred over the spoken tone-sandhi form.
    const pinyin = typeof o.pinyinCitation === 'string' ? o.pinyinCitation : o.pinyin
    if (typeof o.hanzi === 'string' && HAN.test(o.hanzi) && typeof pinyin === 'string' && typeof o.meaningVi === 'string' && Array.isArray(o.sources) && o.sources.length) {
      if (!out.has(o.hanzi))
        out.set(o.hanzi, {
          id: vocabId(o.hanzi),
          hanzi: o.hanzi,
          pinyin,
          meaningVi: o.meaningVi,
          category,
          sources: o.sources as string[],
          unitIds: [],
        })
    }
    Object.values(o).forEach((v) => visit(v, category))
  }
  visit([pinyinData, hanziData], 'word')
  // Number phrases; the plain 0–99 table and large-number samples stay in the Numbers module.
  const numberSections = Object.entries(numbersData)
    .filter(([k]) => k !== 'items' && k !== 'largeNumberExamples' && k !== 'meta')
    .map(([, v]) => v)
  visit(numberSections, 'number-phrase')
  return [...out.values()]
}

const characterEntries: VocabEntry[] = beginnerCharacters.map((c) => ({
  id: `hanzi:${c.hanzi}`,
  hanzi: c.hanzi,
  pinyin: c.pinyin,
  meaningVi: c.meanings.join('; '),
  category: 'character',
  sources: c.sources,
  unitIds: [],
}))

function buildLibrary(): VocabEntry[] {
  const list = [...collectWords(), ...characterEntries]
  for (const v of verifiedVocabulary) {
    const existing = list.find((x) => x.hanzi === v.hanzi)
    const example = v.example ?? undefined
    if (existing) {
      existing.unitIds = [...new Set([...existing.unitIds, ...v.unitIds])]
      existing.sources = [...new Set([...existing.sources, ...v.sources])]
      if (example && !existing.example) existing.example = example
    } else {
      list.push({
        id: [...v.hanzi].length === 1 ? `hanzi:${v.hanzi}` : vocabId(v.hanzi),
        hanzi: v.hanzi,
        pinyin: v.pinyin,
        meaningVi: v.meaningVi,
        category: [...v.hanzi].length === 1 ? 'character' : 'word',
        sources: v.sources,
        unitIds: v.unitIds,
        example,
      })
    }
  }
  for (const h of hsk1Vocabulary) {
    const existing = list.find((x) => x.hanzi === h.hanzi)
    const extra = { hsk1Lesson: h.lesson, partOfSpeech: h.partOfSpeech ?? undefined }
    const unitId = `s1-u${h.lesson}`
    if (existing) {
      Object.assign(existing, extra)
      if (!existing.unitIds.includes(unitId)) existing.unitIds.push(unitId)
      existing.sources = [...new Set([...existing.sources, ...h.sources])]
    } else {
      const single = [...h.hanzi].length === 1
      list.push({
        id: single ? `hanzi:${h.hanzi}` : vocabId(h.hanzi),
        hanzi: h.hanzi,
        pinyin: h.pinyin,
        meaningVi: h.meaningVi,
        category: single ? 'character' : 'word',
        sources: h.sources,
        unitIds: [unitId],
        ...extra,
      })
    }
  }
  // Giáo trình chuẩn HSK 2 / HSK 3 / HSK 4: new words printed under each text (proper names are left out).
  const toneless = (p: string) => p.replace(/\s+/g, '').toLowerCase()
  // Case matters: a capitalised reading is a proper name (HSK 1 张 Zhāng, a surname) and never absorbs a common word (HSK 3 张 zhāng, measure word).
  const sameReading = (a: string, b: string) => a.replace(/\s+/g, '') === b.replace(/\s+/g, '')
  for (const [book, textbook] of [[2, hsk2Textbook], [3, hsk3Textbook], [4, hsk4Textbook]] as const)
    for (const l of textbook) {
      const unitId = `s${book}-u${l.lesson}`
      const lessonKey = (['hsk2Lesson', 'hsk3Lesson', 'hsk4Lesson'] as const)[book - 2]!
      for (const t of l.texts)
        for (const w of t.words) {
          const source = `GTC-HSK${book} tr.${t.page ?? l.bookPage}`
          const existing = list.find((x) => x.hanzi === w.hanzi && sameReading(x.pinyin, w.pinyin))
          if (existing) {
            existing[lessonKey] ??= l.lesson
            existing.partOfSpeech ??= w.pos ?? undefined
            if (!existing.unitIds.includes(unitId)) existing.unitIds.push(unitId)
            existing.sources = [...new Set([...existing.sources, source, 'CC-CEDICT'])]
            continue
          }
          const single = [...w.hanzi].length === 1
          const base = single ? `hanzi:${w.hanzi}` : vocabId(w.hanzi)
          // Same characters, different reading (e.g. 长 cháng / zhǎng): a separate entry keyed by its Pinyin.
          const id = list.some((x) => x.id === base) ? `${base}@${toneless(w.pinyin)}` : base
          list.push({ id, hanzi: w.hanzi, pinyin: w.pinyin, meaningVi: w.vi, category: single ? 'character' : 'word', sources: [source, 'CC-CEDICT'], unitIds: [unitId], [lessonKey]: l.lesson, partOfSpeech: w.pos ?? undefined })
        }
    }
  return list
}

export const vocabLibrary: VocabEntry[] = buildLibrary()
export const findVocab = (id: string) => vocabLibrary.find((v) => v.id === id)
export const vocabByCategory = (c: VocabCategory) => vocabLibrary.filter((v) => v.category === c)

/** Project sample items (data/hsk1_sample.json) not yet verified — shown with an "unverified" label only. */
export const unverifiedSample: VocabItem[] = projectSample.filter((v) => !verifiedSampleIds.has(v.id) && !hsk1Vocabulary.some((h) => h.hanzi === v.simplified))
/** Library entries taught in a given lesson of Giáo trình chuẩn HSK 1. */
export const hsk1LessonVocab = (lesson: number) => vocabLibrary.filter((v) => v.hsk1Lesson === lesson)
