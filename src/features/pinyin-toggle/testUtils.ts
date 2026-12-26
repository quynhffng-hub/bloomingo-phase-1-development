import { createEmptyProgress, recordFlashcardMark } from '@/services/progress/progress'
export { PINYIN_PREF_KEY } from '@/services/preferences/pinyinDisplay'
export function recordFlashcardMarkForTest() {
  const later = recordFlashcardMark(createEmptyProgress(), 'vocab:你好', false)
  if (later.reviewLaterIds[0] !== 'vocab:你好') throw new Error('not saved')
  return recordFlashcardMark(later, 'vocab:你好', true)
}
