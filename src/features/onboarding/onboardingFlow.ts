import type { DailyStudyTime, LearningGoalId, LevelId } from '@/data/onboarding/options'
import { LEARNING_GOAL_IDS, LEVEL_IDS } from '@/data/onboarding/options'
import { z } from 'zod'

/**
 * Pure onboarding state machine — no React, no storage — so the flow rules are unit-testable.
 */
export const ONBOARDING_STEPS = ['welcome', 'goals', 'level', 'daily', 'done'] as const
export type OnboardingStep = (typeof ONBOARDING_STEPS)[number]

export interface OnboardingAnswers {
  learningGoals: LearningGoalId[]
  currentLevel: LevelId | null
  dailyStudyTime: DailyStudyTime
  /** Questions the learner explicitly skipped, so the summary can say "Đã bỏ qua". */
  skipped: Array<'goals' | 'level'>
}

export interface OnboardingState {
  stepIndex: number
  /** +1 forward / -1 back — drives the slide direction of the transition. */
  direction: 1 | -1
  answers: OnboardingAnswers
  error: string | null
}

export type OnboardingAction =
  | { type: 'next' }
  | { type: 'back' }
  | { type: 'skip' }
  | { type: 'goTo'; step: OnboardingStep }
  | { type: 'toggleGoal'; goal: LearningGoalId }
  | { type: 'selectLevel'; level: LevelId }
  | { type: 'selectDailyTime'; minutes: DailyStudyTime }

export const LAST_STEP_INDEX = ONBOARDING_STEPS.length - 1

export function stepAt(index: number): OnboardingStep {
  return ONBOARDING_STEPS[Math.min(Math.max(index, 0), LAST_STEP_INDEX)] ?? 'welcome'
}

export function createInitialState(answers?: Partial<OnboardingAnswers>, stepIndex = 0): OnboardingState {
  return {
    stepIndex: Math.min(Math.max(stepIndex, 0), LAST_STEP_INDEX),
    direction: 1,
    error: null,
    answers: {
      learningGoals: answers?.learningGoals ?? [],
      currentLevel: answers?.currentLevel ?? null,
      dailyStudyTime: answers?.dailyStudyTime ?? 10,
      skipped: answers?.skipped ?? [],
    },
  }
}

/** Returns an error message when the learner must answer (or skip) before moving on. */
export function validateStep(step: OnboardingStep, answers: OnboardingAnswers): string | null {
  if (step === 'goals' && answers.learningGoals.length === 0) return 'Hãy chọn ít nhất một mục tiêu, hoặc bấm “Bỏ qua”.'
  if (step === 'level' && answers.currentLevel === null) return 'Hãy chọn trình độ của bạn, hoặc bấm “Bỏ qua”.'
  return null
}

/** Question steps can be skipped. Skipping the daily step keeps the current (default) time. */
export function canSkipStep(step: OnboardingStep): step is 'goals' | 'level' | 'daily' {
  return step === 'goals' || step === 'level' || step === 'daily'
}

function withoutSkip(skipped: OnboardingAnswers['skipped'], step: 'goals' | 'level') {
  return skipped.filter((s) => s !== step)
}

export function onboardingReducer(state: OnboardingState, action: OnboardingAction): OnboardingState {
  const step = stepAt(state.stepIndex)
  switch (action.type) {
    case 'next': {
      if (state.stepIndex >= LAST_STEP_INDEX) return state
      const error = validateStep(step, state.answers)
      if (error) return { ...state, error }
      return { ...state, stepIndex: state.stepIndex + 1, direction: 1, error: null }
    }
    case 'back':
      if (state.stepIndex === 0) return state
      return { ...state, stepIndex: state.stepIndex - 1, direction: -1, error: null }
    case 'skip': {
      if (!canSkipStep(step)) return state
      if (step === 'daily') return { ...state, stepIndex: state.stepIndex + 1, direction: 1, error: null }
      const answers: OnboardingAnswers = {
        ...state.answers,
        ...(step === 'goals' ? { learningGoals: [] } : { currentLevel: null }),
        skipped: [...withoutSkip(state.answers.skipped, step), step],
      }
      return { ...state, answers, stepIndex: state.stepIndex + 1, direction: 1, error: null }
    }
    case 'goTo': {
      const target = ONBOARDING_STEPS.indexOf(action.step)
      if (target < 0) return state
      return { ...state, stepIndex: target, direction: target >= state.stepIndex ? 1 : -1, error: null }
    }
    case 'toggleGoal': {
      const has = state.answers.learningGoals.includes(action.goal)
      // Keep a stable order matching the option list.
      const learningGoals = LEARNING_GOAL_IDS.filter((id) => (id === action.goal ? !has : state.answers.learningGoals.includes(id)))
      return { ...state, error: null, answers: { ...state.answers, learningGoals, skipped: withoutSkip(state.answers.skipped, 'goals') } }
    }
    case 'selectLevel':
      return { ...state, error: null, answers: { ...state.answers, currentLevel: action.level, skipped: withoutSkip(state.answers.skipped, 'level') } }
    case 'selectDailyTime':
      return { ...state, error: null, answers: { ...state.answers, dailyStudyTime: action.minutes } }
  }
}

/** In-progress answers survive a page reload until onboarding is finished. */
export const onboardingDraftSchema = z.object({
  version: z.literal(1),
  stepIndex: z.number().int().min(0).max(LAST_STEP_INDEX),
  answers: z.object({
    learningGoals: z.array(z.enum(LEARNING_GOAL_IDS)),
    currentLevel: z.enum(LEVEL_IDS).nullable(),
    dailyStudyTime: z.union([z.literal(5), z.literal(10), z.literal(15)]),
    skipped: z.array(z.enum(['goals', 'level'])),
  }),
})

export type OnboardingDraft = z.infer<typeof onboardingDraftSchema>

export function toDraft(state: OnboardingState): OnboardingDraft {
  return { version: 1, stepIndex: state.stepIndex, answers: state.answers }
}
