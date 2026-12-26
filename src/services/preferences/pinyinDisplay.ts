import { useSyncExternalStore } from 'react'
import { z } from 'zod'
import { readValidated, writeJson } from '@/services/storage/localStore'
import type { LearnerProfile } from '@/services/profile/profile'

/**
 * Learner preference: show Pinyin under Chinese text (lessons, vocabulary, examples, conversation, games).
 * Only the display changes — Pinyin stays in the data. `null` = not chosen yet → default by level:
 * on for beginners ('new', 'some-pinyin' or level not given), off for learners who studied before.
 */
const prefSchema = z.object({ version: z.literal(1), showPinyin: z.boolean().nullable() })
export const PINYIN_PREF_KEY = 'bloomingo.display.v1'

export interface PinyinPrefRepository {
  load(): boolean | null
  save(value: boolean): boolean
}
export const localPinyinPrefRepository: PinyinPrefRepository = {
  load: () => readValidated(PINYIN_PREF_KEY, prefSchema)?.showPinyin ?? null,
  save: (value) => writeJson(PINYIN_PREF_KEY, { version: 1, showPinyin: value }),
}

export const defaultShowPinyin = (level: LearnerProfile['currentLevel']) => level !== 'studied-before'

let repo: PinyinPrefRepository = localPinyinPrefRepository
let cached: { value: boolean | null } | null = null
const listeners = new Set<() => void>()
const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => listeners.delete(cb)
}
const read = () => (cached ??= { value: repo.load() }).value

export function setShowPinyin(value: boolean) {
  repo.save(value)
  cached = { value }
  listeners.forEach((l) => l())
}
/** Tests: swap the repository and forget the cached value. */
export function resetPinyinPref(next: PinyinPrefRepository = localPinyinPrefRepository) {
  repo = next
  cached = null
  listeners.forEach((l) => l())
}

/** Stored choice, or the level default. Shared by every screen; changing it updates all of them. */
export function useShowPinyinRaw(level: LearnerProfile['currentLevel']): boolean {
  const stored = useSyncExternalStore(subscribe, read, read)
  return stored ?? defaultShowPinyin(level)
}
