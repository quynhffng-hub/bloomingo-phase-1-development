import { readValidated, removeKey, writeJson } from '@/services/storage/localStore'
import { onboardingDraftSchema, type OnboardingDraft } from './onboardingFlow'

const DRAFT_KEY = 'bloomingo.onboarding-draft.v1'

export const onboardingDraftStore = {
  load: (): OnboardingDraft | null => readValidated(DRAFT_KEY, onboardingDraftSchema),
  save: (draft: OnboardingDraft) => writeJson(DRAFT_KEY, draft),
  clear: () => removeKey(DRAFT_KEY),
}
