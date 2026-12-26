import '@testing-library/jest-dom/vitest'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import { resetSpeechForTests } from '@/services/audio/speech'
import { resetPinyinPref } from '@/services/preferences/pinyinDisplay'

afterEach(() => {
  cleanup()
  window.localStorage.clear()
  resetSpeechForTests()
  resetPinyinPref()
})

// jsdom does not implement scrolling; React Router's ScrollRestoration calls it on navigation.
window.scrollTo = (() => {}) as typeof window.scrollTo
