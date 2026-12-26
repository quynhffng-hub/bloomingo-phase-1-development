import { useCallback, useMemo, useState, type ReactNode } from 'react'
import {
  createDefaultProfile,
  localProfileRepository,
  normalizeDisplayName,
  type LearnerProfile,
  type ProfileRepository,
} from '@/services/profile/profile'
import { XP_PER_FIRST_COMPLETION } from '@/data/lessons/lessons'
import {
  createEmptyProgress,
  localProgressRepository,
  recordLessonCompletion,
  recordPracticeSession,
  recordPlacement,
  recordReview,
  recordFlashcardMark,
  type LearningProgress,
  type ProgressRepository,
} from '@/services/progress/progress'
import { onboardingDraftStore } from '@/features/onboarding/onboardingDraft'
import { LearnerDataContext, type LearnerDataContextValue } from './learnerContext'

interface LearnerDataProviderProps {
  children: ReactNode
  profileRepository?: ProfileRepository
  progressRepository?: ProgressRepository
}

export function LearnerDataProvider({
  children,
  profileRepository = localProfileRepository,
  progressRepository = localProgressRepository,
}: LearnerDataProviderProps) {
  const [profile, setProfile] = useState<LearnerProfile>(() => profileRepository.load() ?? createDefaultProfile())
  const [progress, setProgress] = useState<LearningProgress>(() => progressRepository.load() ?? createEmptyProgress())

  const [dataVersion, setDataVersion] = useState(0)

  const updateProfile = useCallback<LearnerDataContextValue['updateProfile']>(
    (changes) => {
      const next: LearnerProfile = {
        ...profile,
        ...changes,
        displayName: changes.displayName !== undefined ? normalizeDisplayName(changes.displayName) : profile.displayName,
      }
      const saved = profileRepository.save(next)
      setProfile(next)
      return saved
    },
    [profile, profileRepository],
  )

  const completeOnboarding = useCallback<LearnerDataContextValue['completeOnboarding']>(
    (result) => {
      const next: LearnerProfile = {
        ...profile,
        learningGoals: result.learningGoals,
        currentLevel: result.currentLevel,
        dailyStudyTime: result.dailyStudyTime,
        onboardingCompleted: true,
        onboardingCompletedAt: new Date().toISOString(),
      }
      const saved = profileRepository.save(next)
      setProfile(next)
      return saved
    },
    [profile, profileRepository],
  )

  const completeLesson = useCallback<LearnerDataContextValue['completeLesson']>(
    (lessonId, score) => {
      const result = recordLessonCompletion(progress, lessonId, score, XP_PER_FIRST_COMPLETION)
      const saved = progressRepository.save(result.progress)
      setProgress(result.progress)
      return { xpGained: result.xpGained, firstCompletion: result.firstCompletion, saved }
    },
    [progress, progressRepository],
  )

  const recordPractice = useCallback<LearnerDataContextValue['recordPractice']>(
    (moduleId, score, learnedIds) => {
      const next = recordPracticeSession(progress, moduleId, score, new Date(), learnedIds)
      progressRepository.save(next)
      setProgress(next)
    },
    [progress, progressRepository],
  )

  const recordReviews = useCallback<LearnerDataContextValue['recordReviews']>(
    (answers) => {
      const now = new Date()
      const next = answers.reduce((p, a) => recordReview(p, a.id, a.remembered, now), progress)
      progressRepository.save(next)
      setProgress(next)
    },
    [progress, progressRepository],
  )

  const savePlacement = useCallback<LearnerDataContextValue['savePlacement']>(
    (result) => {
      const next = recordPlacement(progress, result)
      progressRepository.save(next)
      setProgress(next)
    },
    [progress, progressRepository],
  )

  const markFlashcard = useCallback<LearnerDataContextValue['markFlashcard']>(
    (id, remembered) => {
      setProgress((current) => {
        const next = recordFlashcardMark(current, id, remembered)
        progressRepository.save(next)
        return next
      })
    },
    [progressRepository],
  )

  const resetAllData = useCallback(() => {
    onboardingDraftStore.clear()
    profileRepository.clear()
    progressRepository.clear()
    setProfile(createDefaultProfile())
    setProgress(createEmptyProgress())
    setDataVersion((v) => v + 1)
  }, [profileRepository, progressRepository])

  const value = useMemo(
    () => ({ profile, progress, dataVersion, updateProfile, completeOnboarding, completeLesson, recordPractice, recordReviews, savePlacement, markFlashcard, resetAllData }),
    [profile, progress, dataVersion, updateProfile, completeOnboarding, completeLesson, recordPractice, recordReviews, savePlacement, markFlashcard, resetAllData],
  )

  return <LearnerDataContext.Provider value={value}>{children}</LearnerDataContext.Provider>
}
