import { conversationLines } from '@/data/content/conversation'
import type { CardExample } from '@/features/lessons/content'
import { vocabLibrary } from './library'
import { lessonTokens } from './unitVocab'

// Kept apart from unitVocab.ts (loaded by the roadmap) so the conversation data stays out of the main bundle.
export interface LessonFlashcard {
  id: string
  hanzi: string
  pinyin: string
  meaningVi: string
  /** Usage example: the item's own verified example, else a lesson example containing it (null when none). */
  example: { zh: string; pinyin: string; vi: string } | null
}
export const MAX_LESSON_FLASHCARDS = 12

/**
 * Flashcards for a finished lesson: library items (verified, with Pinyin and meaning) that appear in the
 * lesson's own cards, in teaching order. Nothing random — an empty list means the lesson has no such items.
 */
export function lessonFlashcards(lessonId: string): LessonFlashcard[] {
  const examples: CardExample[] = []
  const tokens = lessonTokens([lessonId], examples)
  const out: LessonFlashcard[] = []
  for (const t of tokens) {
    const v = vocabLibrary.find((x) => x.hanzi === t)
    if (!v || out.some((o) => o.id === v.id)) continue
    const fromLesson = examples.find((e) => e.hanzi !== v.hanzi && e.hanzi.includes(v.hanzi) && e.pinyin && e.meaningVi)
    out.push({
      id: v.id,
      hanzi: v.hanzi,
      pinyin: v.pinyin,
      meaningVi: v.meaningVi,
      example: v.example ?? (fromLesson ? { zh: fromLesson.hanzi, pinyin: fromLesson.pinyin!, vi: fromLesson.meaningVi! } : conversationExample(v.hanzi)),
    })
    if (out.length === MAX_LESSON_FLASHCARDS) break
  }
  return out
}

/** Shortest verified daily-conversation sentence that uses the word as a whole token (data/daily_conversation.json). */
export function conversationExample(hanzi: string): LessonFlashcard['example'] {
  const line = conversationLines
    .filter((l) => l.tokens.some((t) => t.zh === hanzi))
    .sort((a, b) => a.zh.length - b.zh.length)[0]
  return line ? { zh: line.zh, pinyin: line.pinyin, vi: line.vi } : null
}

/** Flashcards for item ids (e.g. the learner's "Cần ôn lại" list), from the same library. */
export function flashcardsFor(ids: string[]): LessonFlashcard[] {
  return ids
    .map((id) => vocabLibrary.find((v) => v.id === id))
    .filter((v): v is NonNullable<typeof v> => !!v)
    .map((v) => ({ id: v.id, hanzi: v.hanzi, pinyin: v.pinyin, meaningVi: v.meaningVi, example: v.example ?? conversationExample(v.hanzi) }))
}
