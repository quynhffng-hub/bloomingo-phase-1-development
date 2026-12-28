import { z } from 'zod'
import hskJson from '../../../data/hsk1_sample.json'
import stage0Json from '../../../data/vocabulary_stage0.json'
import hsk1Json from '../../../data/vocabulary_hsk1.json'
import { smoothWordVi } from './viSmooth'

/** Vocabulary sample from the original project documents (data/hsk1_sample.json). Not an official HSK list. */
const vocabItemSchema = z.object({
  id: z.string(),
  simplified: z.string(),
  traditional: z.string().optional(),
  pinyin: z.string(),
  meaningVi: z.string(),
  partOfSpeech: z.string().optional(),
  exampleZh: z.string(),
  examplePinyin: z.string(),
  exampleVi: z.string(),
  level: z.string(),
  tags: z.array(z.string()),
})

const parsed = z.object({ meta: z.object({ title: z.string(), note: z.string() }).passthrough(), items: z.array(vocabItemSchema) }).parse(hskJson)

export type VocabItem = z.infer<typeof vocabItemSchema>
export const vocabulary: VocabItem[] = parsed.items
export const vocabularyNote = parsed.meta.note

// ---------- Verified Stage 0 vocabulary (data/vocabulary_stage0.json) ----------

const verifiedItemSchema = z.object({
  id: z.string(),
  hanzi: z.string().regex(/^\p{Script=Han}+$/u),
  pinyin: z.string().min(1),
  meaningVi: z.string().min(1),
  unitIds: z.array(z.string()),
  hskLevel: z.number().int().min(1).max(9).nullable(),
  example: z.object({ zh: z.string(), pinyin: z.string(), vi: z.string() }).nullable(),
  /** At least two independent sources for every item (policy in meta.review). */
  sources: z.array(z.string()).min(2),
  verification: z.string().min(1),
})
const stage0Parsed = z
  .object({
    meta: z.object({ title: z.string(), updatedAt: z.string(), review: z.object({ status: z.literal('verified-against-dictionaries'), policy: z.string() }), sources: z.record(z.string(), z.string()), note: z.string() }),
    items: z.array(verifiedItemSchema),
  })
  .parse(stage0Json)

export type VerifiedVocabItem = z.infer<typeof verifiedItemSchema>
/** Stage 0 vocabulary checked against HSK 3.1, CC-CEDICT and Unihan (see each item's `verification`). */
export const verifiedVocabulary: VerifiedVocabItem[] = stage0Parsed.items
export const verifiedVocabularyMeta = stage0Parsed.meta
/** hsk1_sample ids that were checked and now live in vocabulary_stage0.json. */
export const verifiedSampleIds = new Set(
  stage0Parsed.items.flatMap((i) => i.sources.map((s) => /^PROJ hsk1_sample (v\d+)$/.exec(s)?.[1]).filter((x): x is string => !!x)),
)

// ---------- Giáo trình chuẩn HSK 1 vocabulary (data/vocabulary_hsk1.json) ----------

const hsk1ItemSchema = z.object({
  id: z.string(),
  hanzi: z.string().regex(/^\p{Script=Han}+$/u),
  /** Dictionary (citation) Pinyin; `pinyinTextbook` is the form printed in the textbook (may show tone sandhi / neutral tone). */
  pinyin: z.string().min(1),
  pinyinTextbook: z.string().min(1),
  partOfSpeech: z.string().nullable(),
  meaningVi: z.string().min(1),
  /** The book's own meaning, when `meaningVi` was smoothed (data/vi_smooth.json). */
  meaningViSource: z.string().min(1).optional(),
  lesson: z.number().int().min(1).max(15),
  lessonNote: z.string().nullable(),
  kind: z.enum(['core', 'supplementary', 'proper-noun']),
  hskLevel: z.number().int().min(1).max(9).nullable(),
  textbookLevel: z.string().optional(),
  sources: z.array(z.string()).min(2),
  verification: z.string().min(1),
})
const hsk1Parsed = z
  .object({
    meta: z.object({
      title: z.string(),
      updatedAt: z.string(),
      source: z.object({ id: z.string(), title: z.string(), file: z.string(), pages: z.string() }),
      review: z.object({ status: z.literal('verified-against-dictionaries'), policy: z.string() }),
      sources: z.record(z.string(), z.string()),
      license: z.string(),
      lessons: z.array(z.object({ lesson: z.number().int(), titleZh: z.string(), titleVi: z.string() })).length(15),
      excluded: z.string(),
    }),
    items: z.array(hsk1ItemSchema),
  })
  .parse(hsk1Json)

export type Hsk1VocabItem = z.infer<typeof hsk1ItemSchema>
/** Vocabulary table of Giáo trình chuẩn HSK 1, each Pinyin cross-checked with CC-CEDICT / HSK 3.1. */
export const hsk1Vocabulary: Hsk1VocabItem[] = hsk1Parsed.items.map((i) => {
  // Smoother meaning (data/vi_smooth.json); the printed one stays in `meaningViSource`.
  const vi = smoothWordVi(i.hanzi, i.meaningVi)
  return vi === i.meaningVi ? i : { ...i, meaningVi: vi, meaningViSource: i.meaningVi }
})
export const hsk1VocabularyMeta = hsk1Parsed.meta
