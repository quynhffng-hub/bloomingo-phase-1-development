import { createContext } from 'react'
import type { LearnerProfile } from '@/services/profile/profile'
import type { LearningProgress, PlacementResult } from '@/services/progress/progress'

export type OnboardingResult = Pick<LearnerProfile, 'learningGoals' | 'currentLevel' | 'dailyStudyTime'>

export interface LearnerDataContextValue {
  profile: LearnerProfile
  progress: LearningProgress
  /** Increments whenever all data is reset; lets forms re-initialise. */
  dataVersion: number
  /** Persists profile changes. Returns false when the browser refused to store data. */
  updateProfile: (changes: Partial<Pick<LearnerProfile, 'displayName' | 'dailyStudyTime'>>) => boolean
  /** Saves onboarding answers and marks onboarding complete. Returns false if storage failed. */
  completeOnboarding: (result: OnboardingResult) => boolean
  /** Records a finished lesson (XP only on first completion). Returns XP gained and whether it was saved. */
  completeLesson: (lessonId: string, score: { correct: number; total: number }) => { xpGained: number; firstCompletion: boolean; saved: boolean }
  /** Records a practice session for a module (no XP). */
  recordPractice: (moduleId: string, score: { correct: number; total: number }, learnedIds?: string[]) => void
  recordReviews: (answers: Array<{ id: string; remembered: boolean }>) => void
  savePlacement: (result: PlacementResult) => void
  /** Saves a flashcard mark: "Đã nhớ" (true) or "Cần ôn lại" (false). */
  markFlashcard: (id: string, remembered: boolean) => void
  /** Clears all locally stored learner data and returns to defaults. */
  resetAllData: () => void
}

export const LearnerDataContext = createContext<LearnerDataContextValue | null>(null)
