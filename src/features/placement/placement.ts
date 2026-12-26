import { curriculumStages } from '@/data/curriculum/stages'
import type { QuizStep } from '@/data/lessons/lessons'
import { buildQuiz, shuffle, type Question, type Rng } from '@/features/lessons/quiz'
import type { PlacementResult } from '@/services/progress/progress'

/**
 * Placement test: 6 questions per foundation module, all built by the existing quiz generators
 * from verified data. Passing a module = at least PASS_RATIO correct. The result only recommends a
 * starting lesson — it never marks lessons as completed.
 */
export const PASS_RATIO = 5 / 6

export interface PlacementSection {
  id: 'pinyin' | 'tones' | 'numbers' | 'hanzi'
  title: string
  unitIds: string[]
  steps: Array<[QuizStep['generator'], number]>
}

export const PLACEMENT_SECTIONS: PlacementSection[] = [
  { id: 'pinyin', title: 'Pinyin', unitIds: ['s0-u2', 's0-u3'], steps: [['initial-example', 2], ['initial-group', 2], ['final-group', 1], ['spelling-example', 1]] },
  { id: 'tones', title: 'Thanh điệu', unitIds: ['s0-u4', 's0-u5'], steps: [['tone-mark', 2], ['tone-contour', 2], ['sandhi-spoken', 2]] },
  { id: 'numbers', title: 'Số đếm', unitIds: ['s0-u6', 's0-u7'], steps: [['number-hanzi', 2], ['hanzi-pinyin', 2], ['life-pinyin', 2]] },
  { id: 'hanzi', title: 'Chữ Hán', unitIds: ['s0-u8', 's0-u9'], steps: [['stroke-name', 2], ['radical-meaning', 2], ['hanzi-meaning', 2]] },
]

export interface PlacementQuestion {
  section: PlacementSection['id']
  question: Question
}

export function buildPlacement(rng: Rng): PlacementQuestion[] {
  return PLACEMENT_SECTIONS.flatMap((s) =>
    shuffle(
      s.steps.flatMap(([generator, count]) => buildQuiz({ type: 'quiz', generator, count }, rng)),
      rng,
    ).map((question) => ({ section: s.id, question: { ...question, id: `${s.id}-${question.id}` } })),
  )
}

const firstLessonOf = (unitIds: string[]) =>
  curriculumStages.flatMap((st) => st.units).filter((u) => unitIds.includes(u.id)).flatMap((u) => u.lessonIds)[0] ?? null

export function scorePlacement(questions: PlacementQuestion[], answers: Record<string, number>, now: Date = new Date()): PlacementResult {
  const scores: PlacementResult['scores'] = {}
  for (const s of PLACEMENT_SECTIONS) {
    const qs = questions.filter((q) => q.section === s.id)
    if (qs.length) scores[s.id] = { correct: qs.filter((q) => answers[q.question.id] === q.question.answerIndex).length, total: qs.length }
  }
  const firstWeak = PLACEMENT_SECTIONS.find((s) => {
    const sc = scores[s.id]
    return sc && sc.correct / sc.total < PASS_RATIO
  })
  return { takenAt: now.toISOString(), scores, recommendedLessonId: firstWeak ? firstLessonOf(firstWeak.unitIds) : null }
}

export const passed = (sc: { correct: number; total: number }) => sc.correct / sc.total >= PASS_RATIO
