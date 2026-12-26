import { z } from 'zod'
import appendixJson from '../../../data/hsk3_appendix.json'

/**
 * Giáo trình chuẩn HSK 3 — vocabulary appendix (book pages 194–207): part-of-speech abbreviations, the word list,
 * proper names, supplementary words (超纲词), new words built from learned ones (旧字新词) and extra words (补充).
 * Transcribed from the scan and cross-checked against the lesson word lists (see meta.review).
 */
const lesson = z.number().int().min(1).max(20)
const word = z.object({ hanzi: z.string().min(1), pinyin: z.string().min(1), pos: z.string().min(1).nullable(), vi: z.string().min(1), lesson })
const page = z.number().int().min(194).max(207)

const appendixSchema = z.object({
  meta: z
    .object({
      title: z.string(),
      updatedAt: z.string(),
      source: z.object({ id: z.literal('GTC-HSK3') }).passthrough(),
      sectionPages: z.object({ pos: page, proper: page, supplementary: page, related: page, extra: page }),
      review: z.object({ status: z.string(), note: z.string() }),
    })
    .passthrough(),
  posAbbreviations: z.array(z.object({ zh: z.string().min(1), vi: z.string().min(1), abbr: z.string().min(1) })).length(16),
  /** `page`: the book page the word is printed on (194–203). */
  words: z.array(word.extend({ page: z.number().int().min(194).max(203) })).min(1),
  proper: z.array(word.omit({ pos: true })),
  /** `level` is the book's printed level (四级, 五级); null where the book prints "/". */
  supplementary: z.array(word.extend({ level: z.string().min(1).nullable() })),
  related: z.array(word.extend({ learned: z.array(z.string().min(1)).min(1) })),
  /** The book prints no Pinyin or meaning here; Pinyin comes from CC-CEDICT. */
  extra: z.array(z.object({ hanzi: z.string().min(1), pinyin: z.string().min(1).nullable(), learned: z.array(z.string().min(1)).min(1) })),
})

export const hsk3Appendix = appendixSchema.parse(appendixJson)
export type Hsk3Appendix = typeof hsk3Appendix
