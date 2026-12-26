import type { QuizStep } from '@/data/lessons/lessons'
import { buildQuiz, type Question, type Rng } from '@/features/lessons/quiz'

/** Practice-menu helpers for the question bank: a mixed topic review, or one question type. */
export const review =
  (topic: NonNullable<QuizStep['topic']>, count = 12) =>
  (rng: Rng): Question[] =>
    buildQuiz({ type: 'quiz', generator: 'topic-review', count: Math.min(count, 10), topic }, rng).concat(
      count > 10 ? buildQuiz({ type: 'quiz', generator: 'topic-review', count: count - 10, topic }, rng) : [],
    )
export const only =
  (generator: QuizStep['generator'], count: number, extra: Partial<QuizStep> = {}) =>
  (rng: Rng): Question[] =>
    buildQuiz({ type: 'quiz', generator, count, ...extra } as QuizStep, rng)
