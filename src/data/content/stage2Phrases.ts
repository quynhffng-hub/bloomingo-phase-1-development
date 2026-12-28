import { z } from 'zod'
import { smoothVi } from './viSmooth'
import json from '../../../data/stage2_phrases.json'

/**
 * Chặng 2 (≈ HSK 2) sentences selected from "3000 câu giao tiếp tiếng Trung thường ngày" (ONBU PDF,
 * references/05-giao-tiep). Every sentence's Pinyin was aligned word by word with CC-CEDICT and every
 * word is HSK 3.1 level 1–2. Units are grouped by Chinese keywords (app grouping, not the book's).
 * Rows with a faulty Vietnamese translation are excluded (references/05-giao-tiep/chang2_loai_bo.json).
 */
const unitSchema = z.object({
  id: z.string().regex(/^s2-u\d+$/),
  order: z.number().int().positive(),
  key: z.string().min(1),
  titleVi: z.string().min(1),
  description: z.string().min(1),
  keywords: z.array(z.string().min(1)),
  /** HSK 3.1 level-2 words met in the unit's sentences (Pinyin from the HSK syllabus), each with one sentence. */
  words: z.array(z.object({ hanzi: z.string().min(1), pinyin: z.string().min(1), example: z.string().min(1) })),
})
const lineSchema = z.object({
  id: z.string().regex(/^onbu-\d+$/),
  no: z.number().int().positive(),
  unit: z.string().regex(/^s2-u\d+$/),
  level: z.union([z.literal(1), z.literal(2)]),
  vi: z.string().min(1),
  zh: z.string().min(1),
  pinyin: z.string().min(1),
  tokens: z.array(z.object({ zh: z.string().min(1), pinyin: z.string() })).min(1),
  page: z.number().int().positive(),
  check: z.enum(['pinyin-matches-cedict', 'pinyin-matches-cedict-neutral-tone']),
  /** The question this line answers (the row right before it in the book). */
  replyTo: z.string().optional(),
  /** The book's own translation, when `vi` was smoothed (data/vi_smooth.json). */
  viSource: z.string().min(1).optional(),
})
const parsed = z
  .object({
    meta: z.object({ title: z.string(), source: z.string(), updatedAt: z.string(), pending: z.string() }).passthrough(),
    units: z.array(unitSchema).min(1),
    items: z.array(lineSchema).min(1),
  })
  .superRefine((d, ctx) => {
    const ids = new Set(d.items.map((i) => i.id))
    for (const i of d.items) if (i.replyTo && !ids.has(i.replyTo)) ctx.addIssue({ code: 'custom', message: `${i.id}: unknown replyTo` })
    for (const u of d.units) for (const w of u.words) if (!ids.has(w.example)) ctx.addIssue({ code: 'custom', message: `${u.id}: unknown example ${w.example}` })
  })
  .parse(json)

export type Stage2Unit = z.infer<typeof unitSchema>
export type PhraseLine = z.infer<typeof lineSchema>
export const stage2Meta = parsed.meta
export const stage2Units: Stage2Unit[] = parsed.units
export const stage2Lines: PhraseLine[] = parsed.items.map((i) => smoothVi(`onbu:${i.id}`, i))
const byId = new Map(stage2Lines.map((l) => [l.id, l]))
export const findPhrase = (id: string) => byId.get(id) ?? null
export const stage2Unit = (id: string) => stage2Units.find((u) => u.id === id)
export const phrasesOfUnit = (unitId: string) => stage2Lines.filter((l) => l.unit === unitId)
/** Question → answer pairs of a unit, in book order. */
export const phrasePairsOfUnit = (unitId: string) =>
  phrasesOfUnit(unitId).flatMap((a) => (a.replyTo && byId.get(a.replyTo) ? [[byId.get(a.replyTo)!, a] as const] : []))
