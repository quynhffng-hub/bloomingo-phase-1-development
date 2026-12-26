import { z } from 'zod'
import { LEARNING_GOAL_IDS, LEVEL_IDS, type DailyStudyTime } from '@/data/onboarding/options'
import { readValidated, removeKey, writeJson } from '@/services/storage/localStore'

export const DISPLAY_NAME_MAX = 24

const dailyStudyTimeSchema = z.union([z.literal(5), z.literal(10), z.literal(15)])

export const learnerProfileSchema = z.object({
  version: z.literal(2),
  displayName: z.string().trim().max(DISPLAY_NAME_MAX),
  /** Chosen during onboarding; may be empty when the learner skipped the question. */
  learningGoals: z.array(z.enum(LEARNING_GOAL_IDS)),
  /** `null` when skipped. Self-reported estimate, not a placement result. */
  currentLevel: z.enum(LEVEL_IDS).nullable(),
  dailyStudyTime: dailyStudyTimeSchema,
  onboardingCompleted: z.boolean(),
  onboardingCompletedAt: z.string().nullable(),
  interfaceLanguage: z.literal('vi'),
  script: z.literal('simplified'),
  createdAt: z.string(),
})

export type LearnerProfile = z.infer<typeof learnerProfileSchema>
export type DailyGoal = DailyStudyTime

/** Phase-1 shape, migrated on load so existing local data is not lost. */
const learnerProfileV1Schema = z.object({
  version: z.literal(1),
  displayName: z.string().trim().max(DISPLAY_NAME_MAX),
  dailyGoalMinutes: dailyStudyTimeSchema,
  interfaceLanguage: z.literal('vi'),
  script: z.literal('simplified'),
  createdAt: z.string(),
})

export function migrateProfileV1(v1: z.infer<typeof learnerProfileV1Schema>): LearnerProfile {
  return {
    version: 2,
    displayName: v1.displayName,
    learningGoals: [],
    currentLevel: null,
    dailyStudyTime: v1.dailyGoalMinutes,
    onboardingCompleted: false,
    onboardingCompletedAt: null,
    interfaceLanguage: 'vi',
    script: 'simplified',
    createdAt: v1.createdAt,
  }
}

export function createDefaultProfile(now: Date = new Date()): LearnerProfile {
  return {
    version: 2,
    displayName: '',
    learningGoals: [],
    currentLevel: null,
    dailyStudyTime: 10,
    onboardingCompleted: false,
    onboardingCompletedAt: null,
    interfaceLanguage: 'vi',
    script: 'simplified',
    createdAt: now.toISOString(),
  }
}

/** Repository boundary: replace this implementation with an API-backed one when accounts exist. */
export interface ProfileRepository {
  load(): LearnerProfile | null
  save(profile: LearnerProfile): boolean
  clear(): void
}

export const PROFILE_STORAGE_KEY = 'bloomingo.profile.v1'

export const localProfileRepository: ProfileRepository = {
  load: () => {
    const current = readValidated(PROFILE_STORAGE_KEY, learnerProfileSchema)
    if (current) return current
    const legacy = readValidated(PROFILE_STORAGE_KEY, learnerProfileV1Schema)
    return legacy ? migrateProfileV1(legacy) : null
  },
  save: (profile) => writeJson(PROFILE_STORAGE_KEY, learnerProfileSchema.parse(profile)),
  clear: () => removeKey(PROFILE_STORAGE_KEY),
}

/** Normalizes a name typed by the learner: trims, collapses spaces, enforces max length. */
export function normalizeDisplayName(input: string): string {
  return input.replace(/\s+/g, ' ').trim().slice(0, DISPLAY_NAME_MAX)
}
