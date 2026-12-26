import { resetSpeechForTests } from '@/services/audio/speech'

/** Minimal fake Web Speech API for jsdom. Returns the list of spoken utterances. */
export interface FakeVoice {
  name: string
  lang: string
  voiceURI?: string
  localService?: boolean
}
export function installSpeech(voices: FakeVoice[]) {
  const spoken: Array<{ text: string; lang: string; rate: number; voice: string | undefined }> = []
  const listeners = new Set<() => void>()
  const list = voices.map((v) => ({ default: false, localService: v.localService ?? true, voiceURI: v.voiceURI ?? v.name, ...v }))
  class Utterance {
    text: string
    lang = ''
    rate = 1
    voice: { name: string } | null = null
    onend: (() => void) | null = null
    onerror: ((e: { error: string }) => void) | null = null
    constructor(text: string) {
      this.text = text
    }
  }
  const synth = {
    getVoices: () => list,
    speak: (u: Utterance) => {
      spoken.push({ text: u.text, lang: u.lang, rate: u.rate, voice: u.voice?.name })
      queueMicrotask(() => u.onend?.())
    },
    cancel: () => {},
    addEventListener: (_: string, cb: () => void) => listeners.add(cb),
    removeEventListener: (_: string, cb: () => void) => listeners.delete(cb),
  }
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true })
  Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: Utterance, configurable: true })
  resetSpeechForTests()
  return spoken
}
export function uninstallSpeech() {
  // @ts-expect-error test cleanup of injected globals
  delete window.speechSynthesis
  // @ts-expect-error test cleanup of injected globals
  delete window.SpeechSynthesisUtterance
  resetSpeechForTests()
}
