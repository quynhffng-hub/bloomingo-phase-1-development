import { useLearnerData } from '@/hooks/useLearnerData'
import { useShowPinyinRaw } from '@/services/preferences/pinyinDisplay'

/** Whether Pinyin is shown under Chinese text: the learner's saved choice, or on for beginners. */
export function useShowPinyin(): boolean {
  const { profile } = useLearnerData()
  return useShowPinyinRaw(profile.currentLevel)
}
