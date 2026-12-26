import { curriculumStages } from '@/data/curriculum/stages'
import type { Lesson } from '@/data/lessons/lessons'
import { resolveCards, type LessonCard } from './content'
import { buildQuiz, createRng, type Question } from './quiz'

export type Screen = { kind: 'intro' } | { kind: 'card'; card: LessonCard } | { kind: 'question'; question: Question }

/** All lesson ids in curriculum order, used for "next lesson". */
export const orderedLessonIds = curriculumStages.flatMap((s) => [...s.units].sort((a, b) => a.order - b.order).flatMap((u) => u.lessonIds))

/** Intro → cards (in step order) → quiz questions. Deterministic for a given seed. */
export function buildScreens(lesson: Lesson, seed: number): Screen[] {
  const rng = createRng(seed)
  const screens: Screen[] = [{ kind: 'intro' }]
  for (const step of lesson.steps) {
    if (step.type === 'cards') resolveCards(step.selector).forEach((card) => screens.push({ kind: 'card', card }))
    else buildQuiz(step, rng).forEach((question) => screens.push({ kind: 'question', question }))
  }
  return screens
}
