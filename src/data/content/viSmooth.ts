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
  })
  .parse(json)

export const viSmoothMeta = parsed.meta
export const viSmoothItems: Readonly<Record<string, string>> = parsed.items

/** The smoothed translation for `key`, with the source's own kept as `viSource` (unchanged when none). */
export function smoothVi<T extends { vi: string | null }>(key: string, x: T): T & { viSource?: string } {
  const vi = viSmoothItems[key]
  return vi && x.vi && vi !== x.vi ? { ...x, vi, viSource: x.vi } : x
}
