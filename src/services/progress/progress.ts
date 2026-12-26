import { z } from 'zod'
import { readValidated, removeKey, writeJson } from '@/services/storage/localStore'
import type { CurriculumStage, CurriculumUnit } from '@/data/curriculum/schema'

/**
 * Learning progress stored locally. Lessons are recorded only when a learner finishes them in the lesson player.
 */
const lessonResultSchema = z.object({
  attempts: z.number().int().positive(),
  bestScore: z.number().min(0).max(1),
  lastScore: z.number().min(0).max(1),
  firstCompletedAt: z.string(),
  lastPracticedAt: z.string(),
})

const practiceResultSchema = z.object({
  sessions: z.number().int().positive(),
  bestScore: z.number().min(0).max(1),
  lastScore: z.number().min(0).max(1),
  lastPracticedAt: z.string(),
})

/** Spaced-repetition state for one learned item (Leitner boxes 1–5). */
const reviewItemSchema = z.object({
  box: z.number().int().min(1).max(5),
  due: z.string(),
  lastReviewedAt: z.string().nullable(),
  correct: z.number().int().nonnegative(),
  wrong: z.number().int().nonnegative(),
})

const placementSchema = z.object({
  takenAt: z.string(),
  scores: z.record(z.string(), z.object({ correct: z.number().int().nonnegative(), total: z.number().int().positive() })),
  /** First lesson of the first module the learner did not pass; null when every module was passed. */
  recommendedLessonId: z.string().nullable(),
})

export const learningProgressSchema = z.object({
  version: z.literal(2),
  completedLessonIds: z.array(z.string()),
  xp: z.number().int().nonnegative(),
  learnedWordIds: z.array(z.string()),
  lessonResults: z.record(z.string(), lessonResultSchema),
  /** Practice sessions per module (e.g. "pinyin", "numbers"). Practice never awards XP. */
  practice: z.record(z.string(), practiceResultSchema).default({}),
  /** Spaced review per learned item id (`hanzi:人`, `vocab:手机`). Added 02/12/2026; older data defaults to {}. */
  reviews: z.record(z.string(), reviewItemSchema).default({}),
  placement: placementSchema.nullable().default(null),
  /** Items marked "Cần ôn lại" on a flashcard (lesson flashcards). Added 03/12/2026; older data defaults to []. */
  reviewLaterIds: z.array(z.string()).default([]),
})

const learningProgressV1Schema = z.object({
  version: z.literal(1),
  completedLessonIds: z.array(z.string()),
  xp: z.number().int().nonnegative(),
  learnedWordIds: z.array(z.string()),
})

export type LearningProgress = z.infer<typeof learningProgressSchema>
export type LessonResult = z.infer<typeof lessonResultSchema>
export type PracticeResult = z.infer<typeof practiceResultSchema>
export type ReviewItem = z.infer<typeof reviewItemSchema>
export type PlacementResult = z.infer<typeof placementSchema>

export function createEmptyProgress(): LearningProgress {
  return { version: 2, completedLessonIds: [], xp: 0, learnedWordIds: [], lessonResults: {}, practice: {}, reviews: {}, placement: null, reviewLaterIds: [] }
}

export interface ProgressRepository {
  load(): LearningProgress | null
  save(progress: LearningProgress): boolean
  clear(): void
}

const STORAGE_KEY = 'bloomingo.progress.v1'

export const localProgressRepository: ProgressRepository = {
  load: () => {
    const current = readValidated(STORAGE_KEY, learningProgressSchema)
    if (current) return current
    const v1 = readValidated(STORAGE_KEY, learningProgressV1Schema)
    return v1 ? { ...v1, version: 2, lessonResults: {}, practice: {}, reviews: {}, placement: null, reviewLaterIds: [] } : null
  },
  save: (progress) => writeJson(STORAGE_KEY, learningProgressSchema.parse(progress)),
  clear: () => removeKey(STORAGE_KEY),
}

/**
 * Records a practice session (flashcards, drills, quizzes) for a module. No XP is awarded.
 * `learnedIds` (e.g. `hanzi:人`) are merged into the shared learned-words list without duplicates.
 */
export function recordPracticeSession(
  progress: LearningProgress,
  moduleId: string,
  score: { correct: number; total: number },
  now: Date = new Date(),
  learnedIds: string[] = [],
): LearningProgress {
  const ratio = score.total > 0 ? Math.min(1, Math.max(0, score.correct / score.total)) : 1
  const prev = progress.practice[moduleId]
  const newIds = learnedIds.filter((id, i) => id && learnedIds.indexOf(id) === i && !progress.learnedWordIds.includes(id))
  // Newly learned items enter spaced review: first review one day later (box 1).
  const reviews = { ...progress.reviews }
  for (const id of newIds) reviews[id] ??= { box: 1, due: addDays(now, REVIEW_INTERVAL_DAYS[1]!).toISOString(), lastReviewedAt: null, correct: 0, wrong: 0 }
  return {
    ...progress,
    learnedWordIds: newIds.length ? [...progress.learnedWordIds, ...newIds] : progress.learnedWordIds,
    reviews,
    practice: {
      ...progress.practice,
      [moduleId]: {
        sessions: (prev?.sessions ?? 0) + 1,
        bestScore: Math.max(prev?.bestScore ?? 0, ratio),
        lastScore: ratio,
        lastPracticedAt: now.toISOString(),
      },
    },
  }
}

export interface LessonCompletion {
  progress: LearningProgress
  xpGained: number
  firstCompletion: boolean
}

/**
 * Records a finished lesson. XP is awarded only on the first completion of each lesson (docs/07),
 * so replaying cannot farm XP; attempts and best score are always updated.
 */
export function recordLessonCompletion(
  progress: LearningProgress,
  lessonId: string,
  score: { correct: number; total: number },
  xpPerFirstCompletion: number,
  now: Date = new Date(),
): LessonCompletion {
  const ratio = score.total > 0 ? Math.min(1, Math.max(0, score.correct / score.total)) : 1
  const prev = progress.lessonResults[lessonId]
  const firstCompletion = !progress.completedLessonIds.includes(lessonId)
  const iso = now.toISOString()
  const result: LessonResult = {
    attempts: (prev?.attempts ?? 0) + 1,
    bestScore: Math.max(prev?.bestScore ?? 0, ratio),
    lastScore: ratio,
    firstCompletedAt: prev?.firstCompletedAt ?? iso,
    lastPracticedAt: iso,
  }
  const xpGained = firstCompletion ? xpPerFirstCompletion : 0
  return {
    progress: {
      ...progress,
      completedLessonIds: firstCompletion ? [...progress.completedLessonIds, lessonId] : progress.completedLessonIds,
      xp: progress.xp + xpGained,
      lessonResults: { ...progress.lessonResults, [lessonId]: result },
    },
    xpGained,
    firstCompletion,
  }
}

export type UnitState = 'completed' | 'in-progress' | 'not-started' | 'content-pending'

/** A unit is only completable once it has real lessons; units without lessons are "content-pending". */
export function getUnitState(unit: CurriculumUnit, progress: LearningProgress): UnitState {
  if (unit.lessonIds.length === 0) return 'content-pending'
  const done = unit.lessonIds.filter((id) => progress.completedLessonIds.includes(id)).length
  if (done === unit.lessonIds.length) return 'completed'
  return done > 0 ? 'in-progress' : 'not-started'
}

export interface ProgressOverview {
  /** Lessons that exist in the curriculum data and can actually be completed. */
  availableLessons: number
  completedLessons: number
  /** 0–100, integer. 0 when no lessons are available yet. */
  percent: number
  xp: number
  wordsLearned: number
  completedUnits: number
  totalUnits: number
  /** First unit (in stage/unit order) that has lessons and is not completed; falls back to the first unfinished unit. */
  nextUnit: { stage: CurriculumStage; unit: CurriculumUnit } | null
  /** First not-yet-completed lesson of `nextUnit`, if it has lessons. */
  nextLessonId: string | null
}

export function computeProgressOverview(stages: CurriculumStage[], progress: LearningProgress): ProgressOverview {
  const orderedStages = [...stages].sort((a, b) => a.order - b.order)
  const units = orderedStages.flatMap((stage) =>
    [...stage.units].sort((a, b) => a.order - b.order).map((unit) => ({ stage, unit })),
  )

  const allLessonIds = new Set(units.flatMap(({ unit }) => unit.lessonIds))
  const completedLessons = progress.completedLessonIds.filter((id) => allLessonIds.has(id)).length
  const availableLessons = allLessonIds.size
  const percent = availableLessons === 0 ? 0 : Math.round((completedLessons / availableLessons) * 100)

  const completedUnits = units.filter(({ unit }) => getUnitState(unit, progress) === 'completed').length
  const learnable = units.find(({ unit }) => ['not-started', 'in-progress'].includes(getUnitState(unit, progress)))
  const nextUnit = learnable ?? units.find(({ unit }) => getUnitState(unit, progress) !== 'completed') ?? null
  const nextLessonId = nextUnit?.unit.lessonIds.find((id) => !progress.completedLessonIds.includes(id)) ?? null

  return {
    availableLessons,
    completedLessons,
    percent,
    xp: progress.xp,
    wordsLearned: progress.learnedWordIds.length,
    completedUnits,
    totalUnits: units.length,
    nextUnit,
    nextLessonId,
  }
}

export type StageLockReason = 'previous-stage-incomplete' | 'previous-stage-content-pending'

export interface StageAccess {
  unlocked: boolean
  reason?: StageLockReason
}

/**
 * Stage 0 is always open. A later stage opens only when every unit of the previous stage is
 * completed — and a stage whose lessons do not exist yet can never count as completed.
 */
export function getStageAccess(stages: CurriculumStage[], stageId: string, progress: LearningProgress): StageAccess {
  const ordered = [...stages].sort((a, b) => a.order - b.order)
  const index = ordered.findIndex((s) => s.id === stageId)
  if (index <= 0) return { unlocked: index === 0 }
  const previous = ordered[index - 1]
  if (!previous) return { unlocked: false }
  const states = previous.units.map((unit) => getUnitState(unit, progress))
  if (states.length === 0 || states.includes('content-pending')) return { unlocked: false, reason: 'previous-stage-content-pending' }
  if (states.every((s) => s === 'completed')) return { unlocked: true }
  return { unlocked: false, reason: 'previous-stage-incomplete' }
}

// ---------- Spaced review (Leitner) ----------
/** Days until the next review for each box. */
export const REVIEW_INTERVAL_DAYS: Record<number, number> = { 1: 1, 2: 2, 3: 4, 4: 8, 5: 16 }
function addDays(d: Date, days: number) {
  return new Date(d.getTime() + days * 86_400_000)
}

/** Item ids due for review at `now`, earliest first. */
export function dueReviewIds(progress: LearningProgress, now: Date = new Date()): string[] {
  return Object.entries(progress.reviews)
    .filter(([, r]) => new Date(r.due).getTime() <= now.getTime())
    .sort((a, b) => a[1].due.localeCompare(b[1].due))
    .map(([id]) => id)
}

/**
 * Records one review answer. Remembered → next box (max 5) and a longer interval;
 * forgotten → back to box 1, due again tomorrow. No XP is awarded.
 */
export function recordReview(progress: LearningProgress, id: string, remembered: boolean, now: Date = new Date()): LearningProgress {
  const prev = progress.reviews[id] ?? { box: 1, due: now.toISOString(), lastReviewedAt: null, correct: 0, wrong: 0 }
  const box = remembered ? Math.min(5, prev.box + 1) : 1
  return {
    ...progress,
    reviews: {
      ...progress.reviews,
      [id]: {
        box,
        due: addDays(now, REVIEW_INTERVAL_DAYS[box]!).toISOString(),
        lastReviewedAt: now.toISOString(),
        correct: prev.correct + (remembered ? 1 : 0),
        wrong: prev.wrong + (remembered ? 0 : 1),
      },
    },
  }
}

export function recordPlacement(progress: LearningProgress, result: PlacementResult): LearningProgress {
  return { ...progress, placement: result }
}

/**
 * One flashcard mark. "Đã nhớ" → learned (enters spaced review if new) and leaves the review-later list;
 * "Cần ôn lại" → kept in the review-later list (and back to box 1 if it was already in spaced review). No XP.
 */
export function recordFlashcardMark(progress: LearningProgress, id: string, remembered: boolean, now: Date = new Date()): LearningProgress {
  const later = progress.reviewLaterIds.filter((x) => x !== id)
  if (remembered) {
    const isNew = !progress.learnedWordIds.includes(id)
    return {
      ...progress,
      reviewLaterIds: later,
      learnedWordIds: isNew ? [...progress.learnedWordIds, id] : progress.learnedWordIds,
      reviews: isNew && !progress.reviews[id] ? { ...progress.reviews, [id]: { box: 1, due: addDays(now, REVIEW_INTERVAL_DAYS[1]!).toISOString(), lastReviewedAt: null, correct: 0, wrong: 0 } } : progress.reviews,
    }
  }
  const prev = progress.reviews[id]
  return {
    ...progress,
    reviewLaterIds: [...later, id],
    reviews: prev ? { ...progress.reviews, [id]: { ...prev, box: 1, due: addDays(now, REVIEW_INTERVAL_DAYS[1]!).toISOString() } } : progress.reviews,
  }
}
