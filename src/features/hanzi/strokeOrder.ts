import { z } from 'zod'
import indexJson from '../../../data/stroke_index.json'

/**
 * Stroke-order data from the open dataset `hanzi-writer-data` (derived from Make Me a Hanzi,
 * Arphic Public License — see public/strokes/ARPHICPL.TXT). Only characters used in data/*.json
 * are copied to public/strokes/ by `npm run data:strokes`. The order is cross-checked against the
 * source rules in strokeData.test.ts.
 */
const strokeIndexSchema = z.object({
  meta: z.object({ source: z.string(), origin: z.string(), license: z.string(), note: z.string(), characters: z.number(), missing: z.array(z.string()) }),
  strokeCounts: z.record(z.string(), z.number().int().positive()),
})
export const strokeIndex = strokeIndexSchema.parse(indexJson)

export const STROKE_DATA_CREDIT = 'Dữ liệu thứ tự nét: Make Me a Hanzi (qua hanzi-writer-data) · Giấy phép Arphic Public License'

export const hasStrokeData = (hanzi: string) => strokeIndex.strokeCounts[hanzi] !== undefined
export const strokeCountOf = (hanzi: string): number | undefined => strokeIndex.strokeCounts[hanzi]

export interface CharacterStrokeJson {
  strokes: string[]
  medians: number[][][]
  radStrokes?: number[]
}

/** ASCII file name of a character's stroke data: code point in hex (一 → 4e00.json). Keep in sync with scripts/build-stroke-data.mjs. */
export const strokeFileName = (hanzi: string) => `${hanzi.codePointAt(0)!.toString(16)}.json`

type Loader = (hanzi: string) => Promise<CharacterStrokeJson>

const defaultLoader: Loader = async (hanzi) => {
  const res = await fetch(`${import.meta.env.BASE_URL}strokes/${strokeFileName(hanzi)}`)
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return (await res.json()) as CharacterStrokeJson
}

let loader: Loader = defaultLoader
const cache = new Map<string, Promise<CharacterStrokeJson>>()

/** Loads (and caches) one character's stroke data. Rejects when the character is not in the dataset. */
export function loadStrokeData(hanzi: string): Promise<CharacterStrokeJson> {
  if (!hasStrokeData(hanzi)) return Promise.reject(new Error(`no stroke data for ${hanzi}`))
  let p = cache.get(hanzi)
  if (!p) {
    p = loader(hanzi)
    p.catch(() => cache.delete(hanzi))
    cache.set(hanzi, p)
  }
  return p
}

/** Test hook: replace the network loader (e.g. read public/strokes from disk). */
export function setStrokeDataLoader(next: Loader | null) {
  loader = next ?? defaultLoader
  cache.clear()
}
