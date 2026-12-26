import { curriculumStages } from '@/data/curriculum/stages'
import { findLesson } from '@/data/lessons/lessons'
import { resolveCards, type CardExample } from '@/features/lessons/content'
import { vocabLibrary, type VocabEntry } from './library'

/**
 * Vocabulary of a curriculum unit = library entries that appear as a stand-alone Chinese token in the
 * unit's lesson cards, plus entries explicitly assigned to the unit (data/vocabulary_stage0.json).
 * Derived from existing content only.
 */
const HAN_RUN = /\p{Script=Han}+/gu

function unitTokens(unitId: string): Set<string> {
  const unit = curriculumStages.flatMap((s) => s.units).find((u) => u.id === unitId)
  return lessonTokens(unit?.lessonIds ?? [])
}

/** Chinese headwords/example words of the given lessons' cards, in teaching order. */
export function lessonTokens(lessonIds: string[], examples?: CardExample[]): Set<string> {
  const tokens = new Set<string>()
  for (const id of lessonIds) {
    for (const step of findLesson(id)?.steps ?? []) {
      if (step.type !== 'cards') continue
      for (const card of resolveCards(step.selector)) {
        // Only the Chinese headword/example fields — not free text.
        const fields =
          card.kind === 'item' ? [card.big, ...card.examples.map((e) => e.hanzi)] : card.kind === 'rule' ? card.examples.map((e) => e.hanzi) : card.kind === 'dialogue' ? card.words.map((e) => e.hanzi) : card.rows.flatMap((r) => card.zhColumns.map((i) => r[i] ?? ''))
        for (const f of fields) if (f) for (const t of f.match(HAN_RUN) ?? []) tokens.add(t)
        if (examples && (card.kind === 'item' || card.kind === 'rule')) examples.push(...card.examples)
      }
    }
  }
  return tokens
}

const cache = new Map<string, VocabEntry[]>()
export function unitVocabulary(unitId: string): VocabEntry[] {
  let list = cache.get(unitId)
  if (!list) {
    const tokens = unitTokens(unitId)
    list = vocabLibrary.filter((v) => v.unitIds.includes(unitId) || tokens.has(v.hanzi))
    cache.set(unitId, list)
  }
  return list
}

