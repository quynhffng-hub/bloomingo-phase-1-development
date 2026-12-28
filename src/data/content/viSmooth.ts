import { z } from 'zod'
import json from '../../../data/vi_smooth.json'

/**
 * Smoother Vietnamese translations (data/vi_smooth.json, built by references/10-ban-dich/build_vi_smooth.py)
 * for GTC HSK 1–2 dialogues, HSK 1 课堂用语 and "3000 câu giao tiếp". Only the Vietnamese changes; the
 * source's own translation is kept as `viSource` next to it.
 *
 * Keys: 'hsk1:L-T-I' / 'hsk2:L-T-I' (lesson, text, 0-based line), 'class:L-I' (HSK 1 课堂用语), 'onbu:ID'.
 */
const parsed = z
  .object({
    meta: z.object({ title: z.string(), updatedAt: z.string(), note: z.string(), scope: z.string() }),
    items: z.record(z.string().regex(/^(hsk[12]:\d+-\d+-\d+|class:\d+-\d+|onbu:onbu-\d+)$/), z.string().min(1)),
    /** New-word meanings, keyed "hanzi|meaning as printed" (GTC HSK 1–2). */
    words: z.record(z.string().regex(/^\p{Script=Han}[^|]*\|.+$/u), z.string().min(1)),
  })
  .parse(json)

export const viSmoothMeta = parsed.meta
export const viSmoothItems: Readonly<Record<string, string>> = parsed.items

/** The smoothed translation for `key`, with the source's own kept as `viSource` (unchanged when none). */
export function smoothVi<T extends { vi: string | null }>(key: string, x: T): T & { viSource?: string } {
  const vi = viSmoothItems[key]
  return vi && x.vi && vi !== x.vi ? { ...x, vi, viSource: x.vi } : x
}

export const viSmoothWords: Readonly<Record<string, string>> = parsed.words

/** The smoothed meaning of a word whose printed meaning is `vi` (unchanged when none). */
export const smoothWordVi = (hanzi: string, vi: string) => viSmoothWords[`${hanzi}|${vi}`] ?? vi

/** A word entry with the smoothed meaning, the printed one kept as `viSource`. */
export function smoothWord<T extends { hanzi: string; vi: string }>(w: T): T & { viSource?: string } {
  const vi = smoothWordVi(w.hanzi, w.vi)
  return vi !== w.vi ? { ...w, vi, viSource: w.vi } : w
}
