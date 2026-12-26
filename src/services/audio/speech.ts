import { useSyncExternalStore } from 'react'
import { resolveAudio, VOICES, type Voice } from './audio'

/**
 * Speech service — the single entry point the UI uses to read Mandarin aloud.
 *
 * Providers are tried in order:
 *  1. `file`      — pre-generated audio listed in data/audio_manifest.json (e.g. Google Cloud TTS later).
 *  2. `webSpeech` — the browser's SpeechSynthesis with a Mandarin (zh-CN preferred) voice. Free, no key;
 *                   quality depends on the voices installed on the device.
 * Switching to a paid TTS later only means filling the manifest (or adding a provider here); the UI is unchanged.
 */
export { VOICES, type Voice }
export const VOICE_LABEL: Record<Voice, string> = { female: 'Giọng nữ', male: 'Giọng nam' }

// ---------- preferences (per device, localStorage with in-memory fallback) ----------
export interface SpeechPrefs {
  gender: Voice
  /** Specific voice chosen by the learner (SpeechSynthesisVoice.voiceURI); null = automatic. */
  voiceURI: string | null
  /** 0.5–1.5; learners default to slightly slower than normal. */
  rate: number
}
export const RATE_MIN = 0.5
export const RATE_MAX = 1.5
export const DEFAULT_PREFS: SpeechPrefs = { gender: 'female', voiceURI: null, rate: 0.85 }
const PREFS_KEY = 'bloomingo.speech.v1'
const LEGACY_VOICE_KEY = 'bloomingo.voice.v1'

const clampRate = (r: number) => (Number.isFinite(r) ? Math.min(RATE_MAX, Math.max(RATE_MIN, Math.round(r * 100) / 100)) : DEFAULT_PREFS.rate)

function readPrefs(): SpeechPrefs {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY)
    if (raw) {
      const o = JSON.parse(raw) as Partial<SpeechPrefs>
      return {
        gender: o.gender === 'male' ? 'male' : 'female',
        voiceURI: typeof o.voiceURI === 'string' ? o.voiceURI : null,
        rate: clampRate(Number(o.rate ?? DEFAULT_PREFS.rate)),
      }
    }
    const legacy = window.localStorage.getItem(LEGACY_VOICE_KEY)
    if (legacy === 'male' || legacy === 'female') return { ...DEFAULT_PREFS, gender: legacy }
  } catch {
    /* storage unavailable */
  }
  return DEFAULT_PREFS
}

let prefs: SpeechPrefs | null = null
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export function getPrefs(): SpeechPrefs {
  prefs ??= readPrefs()
  return prefs
}
export function setPrefs(patch: Partial<SpeechPrefs>) {
  const next = { ...getPrefs(), ...patch }
  next.rate = clampRate(next.rate)
  prefs = next
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(next))
  } catch {
    /* keep in memory */
  }
  emit()
}

// ---------- Web Speech voices ----------
export type Region = 'mainland' | 'generic' | 'taiwan'
export interface ZhVoice {
  voice: SpeechSynthesisVoice
  name: string
  uri: string
  lang: string
  region: Region
  /** Inferred from the voice name only; null when the device does not say. */
  gender: Voice | null
}
export type SpeechStatus = 'loading' | 'ready' | 'unsupported' | 'no-chinese-voice'

const FEMALE_NAMES = ['tingting', 'ting-ting', 'xiaoxiao', 'xiaoyi', 'xiaohan', 'xiaomo', 'xiaorui', 'xiaoshuang', 'xiaoxuan', 'xiaoyan', 'xiaomeng', 'xiaochen', 'xiaoqiu', 'xiaozhen', 'huihui', 'yaoyao', 'lili', 'yu-shu', 'yushu', 'meijia', 'mei-jia', 'shanshan']
const MALE_NAMES = ['kangkang', 'yunxi', 'yunyang', 'yunjian', 'yunxia', 'yunze', 'yunhao', 'yunfeng', 'yunye', 'li-mu', 'limu']

/** Mandarin voices only (Cantonese zh-HK / yue are excluded). */
export function regionOf(lang: string): Region | null {
  const l = lang.replace(/_/g, '-').toLowerCase()
  if (/^(yue|zh-hk|zh-mo)/.test(l) || l.includes('yue')) return null
  if (/^(zh|cmn)(-hans)?-cn$/.test(l) || l === 'zh-hans' || l === 'cmn-hans') return 'mainland'
  if (/^(zh|cmn)(-hant)?-tw$/.test(l)) return 'taiwan'
  if (l === 'zh' || l === 'cmn') return 'generic'
  return null
}
export function genderOf(name: string): Voice | null {
  const n = name.toLowerCase()
  if (n.includes('female') || name.includes('女')) return 'female'
  // "male", "+male1" (espeak-ng variants) — but not the "male" inside "female".
  if (/(^|[^a-z])male/.test(n) || name.includes('男')) return 'male'
  if (FEMALE_NAMES.some((f) => n.includes(f))) return 'female'
  if (MALE_NAMES.some((m) => n.includes(m))) return 'male'
  return null
}
const REGION_RANK: Record<Region, number> = { mainland: 0, generic: 1, taiwan: 2 }

/**
 * Open-source formant engines (e.g. espeak-ng on Linux) often lack a full Mandarin dictionary and read
 * many characters wrongly (e.g. Pinyin + tone number in English). The UI warns when one is in use.
 */
export const isLowQualityVoice = (name: string) => /espeak|ekho|festival|flite|mbrola|pico/i.test(name)

/** 0 = standard voice, 1 = engine variant (espeak-ng "+variant"), 2 = novelty effect unsuitable for learning. */
export function voiceQuality(name: string): number {
  if (/whisper|croak|robot|klatt|announcement|half-?life|wobble|kaukovalta|edward|zac/i.test(name)) return 2
  return name.includes('+') ? 1 : 0
}

export function toZhVoices(list: SpeechSynthesisVoice[]): ZhVoice[] {
  return list
    .map((v) => ({ v, region: regionOf(v.lang) }))
    .filter((x): x is { v: SpeechSynthesisVoice; region: Region } => x.region !== null)
    .map(({ v, region }) => ({ voice: v, name: v.name, uri: v.voiceURI, lang: v.lang, region, gender: genderOf(v.name) }))
    .sort(
      (a, b) =>
        REGION_RANK[a.region] - REGION_RANK[b.region] ||
        voiceQuality(a.name) - voiceQuality(b.name) ||
        Number(b.voice.localService) - Number(a.voice.localService) ||
        a.name.localeCompare(b.name, undefined, { numeric: true }),
    )
}

/** zh-CN first; then the learner's chosen voice or gender. */
export function pickVoice(voices: ZhVoice[], p: SpeechPrefs): ZhVoice | null {
  if (voices.length === 0) return null
  const chosen = p.voiceURI ? voices.find((v) => v.uri === p.voiceURI) : undefined
  if (chosen) return chosen
  const best = REGION_RANK[voices[0]!.region]
  const top = voices.filter((v) => REGION_RANK[v.region] === best)
  const usable = (v: ZhVoice) => voiceQuality(v.name) < 2
  return (
    top.find((v) => v.gender === p.gender && usable(v)) ??
    voices.find((v) => v.gender === p.gender && v.region !== 'taiwan' && usable(v)) ??
    top.find(usable) ??
    top[0]!
  )
}

const synth = (): SpeechSynthesis | null =>
  typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function' ? window.speechSynthesis : null

let voiceState: { status: SpeechStatus; voices: ZhVoice[] } | null = null
let voicesInit = false

function refreshVoices(final: boolean) {
  const s = synth()
  if (!s) {
    voiceState = { status: 'unsupported', voices: [] }
    return emit()
  }
  const all = s.getVoices()
  const zh = toZhVoices(all)
  const status: SpeechStatus = zh.length ? 'ready' : all.length || final ? 'no-chinese-voice' : 'loading'
  voiceState = { status, voices: zh }
  emit()
}

function initVoices() {
  if (voicesInit) return
  voicesInit = true
  const s = synth()
  if (!s) return refreshVoices(true)
  refreshVoices(false)
  s.addEventListener?.('voiceschanged', () => refreshVoices(false))
  // Some browsers never fire voiceschanged; give up waiting after a short delay.
  window.setTimeout(() => refreshVoices(true), 1500)
}

export function getVoiceState() {
  initVoices()
  return voiceState ?? { status: 'loading' as SpeechStatus, voices: [] }
}

/** Test hook: forget cached voices/prefs so a new fake speechSynthesis is picked up. */
export function resetSpeechForTests() {
  voiceState = null
  voicesInit = false
  prefs = null
  speakingText = null
}

// ---------- speaking ----------
let speakingText: string | null = null
export const getSpeakingText = () => speakingText

function setSpeaking(t: string | null) {
  speakingText = t
  emit()
}

/** True when `text` can be read aloud on this device (a pre-generated file or a Mandarin voice). */
export function canSpeak(text: string | null | undefined): boolean {
  if (!text?.trim()) return false
  if (resolveAudio(text, getPrefs().gender)) return true
  return getVoiceState().status === 'ready'
}

export class SpeechError extends Error {}

/** Reads `text` in Mandarin. Resolves when finished (or interrupted by another call). */
export function speak(text: string, p: SpeechPrefs = getPrefs()): Promise<void> {
  const file = resolveAudio(text, p.gender)
  if (file) {
    const audio = new Audio(file.src)
    audio.playbackRate = p.rate
    setSpeaking(text)
    return new Promise((resolve, reject) => {
      audio.onended = () => (setSpeaking(null), resolve())
      audio.onerror = () => (setSpeaking(null), reject(new SpeechError('file')))
      audio.play().catch(() => (setSpeaking(null), reject(new SpeechError('file'))))
    })
  }
  const s = synth()
  const v = pickVoice(getVoiceState().voices, p)
  if (!s) return Promise.reject(new SpeechError('unsupported'))
  if (!v) return Promise.reject(new SpeechError('no-chinese-voice'))
  let u: SpeechSynthesisUtterance
  try {
    s.cancel()
    u = new SpeechSynthesisUtterance(text)
    u.lang = v.lang
    u.rate = p.rate
    try {
      u.voice = v.voice
    } catch {
      /* some engines reject the voice object; the lang still selects a Mandarin voice */
    }
  } catch {
    return Promise.reject(new SpeechError('unsupported'))
  }
  setSpeaking(text)
  return new Promise((resolve, reject) => {
    u.onend = () => {
      if (speakingText === text) setSpeaking(null)
      resolve()
    }
    u.onerror = (e) => {
      if (speakingText === text) setSpeaking(null)
      if (e.error === 'interrupted' || e.error === 'canceled') resolve()
      else reject(new SpeechError(e.error))
    }
    try {
      s.speak(u)
    } catch {
      setSpeaking(null)
      reject(new SpeechError('speak'))
    }
  })
}

export function stopSpeaking() {
  synth()?.cancel()
  setSpeaking(null)
}

// ---------- React hooks ----------
export function useSpeechPrefs(): [SpeechPrefs, (patch: Partial<SpeechPrefs>) => void] {
  return [useSyncExternalStore(subscribe, getPrefs, () => DEFAULT_PREFS), setPrefs]
}
const serverState = { status: 'loading' as SpeechStatus, voices: [] as ZhVoice[] }
export function useSpeechVoices() {
  return useSyncExternalStore(subscribe, getVoiceState, () => serverState)
}
export function useSpeaking() {
  return useSyncExternalStore(subscribe, getSpeakingText, () => null)
}
