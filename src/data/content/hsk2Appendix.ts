import { z } from 'zod'
import appendixJson from '../../../data/hsk2_appendix.json'
import { smoothWordVi } from './viSmooth'

/**
 * Giáo trình chuẩn HSK 2 — appendix (book pages 135–143): part-of-speech abbreviations, the word list,
 * proper names, supplementary words (超纲词), new words built from learned ones (旧字新词),
 * extra words (补充), the character table and the radical table. Transcribed from the scan and
 * cross-checked against the lesson word lists (see meta.review).
 */
const lesson = z.number().int().min(1).max(15)
const word = z.object({ hanzi: z.string().min(1), pinyin: z.string().min(1), pos: z.string().min(1).nullable(), vi: z.string().min(1), lesson })

const appendixSchema = z.object({
  meta: z.object({ title: z.string(), updatedAt: z.string(), source: z.object({ id: z.literal('GTC-HSK2') }).passthrough(), review: z.object({ status: z.string(), note: z.string() }) }).passthrough(),
  posAbbreviations: z.array(z.object({ zh: z.string().min(1), vi: z.string().min(1), abbr: z.string().min(1) })).length(16),
  /** `page`: the book page the word is printed on (135–140). */
  words: z.array(word.extend({ page: z.number().int().min(135).max(140) })).min(1),
  proper: z.array(word.omit({ pos: true })),
  /** `level` is the book's printed level (三级, 六级); null where the book leaves it blank. */
  supplementary: z.array(word.extend({ level: z.string().min(1).nullable(), correction: z.string().min(1).optional() })),
  related: z.array(word.extend({ learned: z.array(z.string().min(1)).min(1) })),
  /** The book prints no Pinyin or meaning here; Pinyin comes from CC-CEDICT, null when CC-CEDICT has no entry. */
  extra: z.array(z.object({ hanzi: z.string().min(1), pinyin: z.string().min(1).nullable(), learned: z.array(z.string().min(1)).min(1) })),
  characters: z.array(z.object({ hanzi: z.string().length(1), lesson })),
  radicals: z.array(z.object({ radical: z.string().length(1), lesson })),
})

const parsedAppendix = appendixSchema.parse(appendixJson)
/** Word list meanings use the app's smoother wording (data/vi_smooth.json), like the lesson word lists. */
export const hsk2Appendix = { ...parsedAppendix, words: parsedAppendix.words.map((w) => ({ ...w, vi: smoothWordVi(w.hanzi, w.vi) })) }
export type Hsk2Appendix = typeof hsk2Appendix
