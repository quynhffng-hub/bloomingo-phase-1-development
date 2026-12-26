import { shuffle, type Rng } from '@/features/lessons/quiz'
import type { VocabEntry } from '@/features/vocabulary/library'

export const PAIRS = 6
export type MatchMode = 'meaning' | 'pinyin'

export interface MatchRound {
  left: VocabEntry[]
  right: VocabEntry[]
}

/** Picks PAIRS items whose answers (meaning or Pinyin) are all different, so every pair is unambiguous. */
export function buildRound(pool: VocabEntry[], mode: MatchMode, rng: Rng): MatchRound | null {
  const seen = new Set<string>()
  const picked: VocabEntry[] = []
  for (const v of shuffle(pool, rng)) {
    const key = (mode === 'meaning' ? v.meaningVi : v.pinyin).toLowerCase()
    if (seen.has(key) || seen.has(`h:${v.hanzi}`)) continue
    seen.add(key)
    seen.add(`h:${v.hanzi}`)
    picked.push(v)
    if (picked.length === PAIRS) break
  }
  if (picked.length < PAIRS) return null
  return { left: picked, right: shuffle(picked, rng) }
}
