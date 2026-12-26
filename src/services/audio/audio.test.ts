import { afterEach, describe, expect, it } from 'vitest'
import { installSpeech, uninstallSpeech } from '@/test/speechMock'
import { audioManifest, hasAnyAudio, resolveAudio, type AudioManifest } from './audio'
import { canSpeak, genderOf, getPrefs, getVoiceState, pickVoice, regionOf, setPrefs, speak, toZhVoices, DEFAULT_PREFS } from './speech'

const manifest: AudioManifest = {
  meta: { ...audioManifest.meta, voices: { female: 'voice-f', male: 'voice-m' }, generatedAt: '2026-12-02T00:00:00Z' },
  items: { 人: { female: 'a.mp3', male: 'b.mp3' }, 口: { female: 'c.mp3' } },
}

afterEach(() => uninstallSpeech())

describe('file provider (future Google TTS) — manifest resolution', () => {
  it('returns the file for the preferred voice and falls back to the other voice', () => {
    expect(resolveAudio('人', 'male', manifest, '/')).toEqual({ src: '/audio/tts/male/b.mp3', voice: 'male', fallback: false })
    expect(resolveAudio('口', 'male', manifest, '/')).toMatchObject({ voice: 'female', fallback: true })
    expect(resolveAudio('女', 'female', manifest, '/')).toBeNull()
  })
  it('ships empty: no paid TTS is used', () => {
    expect(hasAnyAudio()).toBe(false)
  })
})

describe('Web Speech voices', () => {
  it('keeps Mandarin voices only and ranks zh-CN first (Cantonese excluded)', () => {
    expect(regionOf('zh-CN')).toBe('mainland')
    expect(regionOf('zh_CN')).toBe('mainland')
    expect(regionOf('cmn-Hans-CN')).toBe('mainland')
    expect(regionOf('zh-TW')).toBe('taiwan')
    expect(regionOf('zh-HK')).toBeNull()
    expect(regionOf('yue-HK')).toBeNull()
    expect(regionOf('vi-VN')).toBeNull()
  })
  it('infers gender only from voice names that say so', () => {
    expect(genderOf('Microsoft Xiaoxiao Online (Natural) - Chinese (Mainland)')).toBe('female')
    expect(genderOf('Microsoft Kangkang - Chinese (Simplified, PRC)')).toBe('male')
    expect(genderOf('Tingting')).toBe('female')
    expect(genderOf('Google 普通话（中国大陆）')).toBeNull()
    expect(genderOf('Chinese Female')).toBe('female')
    // espeak-ng variants seen on Linux (speech-dispatcher)
    expect(genderOf('Chinese (Mandarin, latin as English)+male1 espeak-ng')).toBe('male')
    expect(genderOf('Chinese (Mandarin, latin as English)+female2 espeak-ng')).toBe('female')
    expect(genderOf('Chinese (Mandarin, latin as English)+Adam espeak-ng')).toBeNull()
  })
  it('never auto-picks a novelty variant (whisper) over a standard voice', () => {
    const fake = (name: string) => ({ name, lang: 'cmn', voiceURI: name, localService: true, default: false }) as SpeechSynthesisVoice
    const vs = toZhVoices(['+female_whisper', '+female2', '+male1', '+Adam', ''].map((x) => fake(`Chinese (Mandarin, latin as English)${x} espeak-ng`)))
    expect(vs[0]!.name).toBe('Chinese (Mandarin, latin as English) espeak-ng')
    expect(pickVoice(vs, DEFAULT_PREFS)?.name).toContain('+female2')
    expect(pickVoice(vs, { ...DEFAULT_PREFS, gender: 'male' })?.name).toContain('+male1')
  })
  it('picks zh-CN first, then the preferred gender, or the voice the learner chose', () => {
    const fake = (name: string, lang: string) => ({ name, lang, voiceURI: name, localService: true, default: false }) as SpeechSynthesisVoice
    const vs = toZhVoices([fake('Mei-Jia', 'zh-TW'), fake('Kangkang', 'zh-CN'), fake('Xiaoxiao', 'zh-CN'), fake('Linh', 'vi-VN')])
    expect(vs.map((v) => v.name)).toEqual(['Kangkang', 'Xiaoxiao', 'Mei-Jia'])
    expect(pickVoice(vs, { ...DEFAULT_PREFS, gender: 'female' })?.name).toBe('Xiaoxiao')
    expect(pickVoice(vs, { ...DEFAULT_PREFS, gender: 'male' })?.name).toBe('Kangkang')
    expect(pickVoice(vs, { ...DEFAULT_PREFS, voiceURI: 'Mei-Jia' })?.name).toBe('Mei-Jia')
    expect(pickVoice([], DEFAULT_PREFS)).toBeNull()
  })
  it('reports unsupported / no Chinese voice', () => {
    expect(getVoiceState().status).toBe('unsupported')
    expect(canSpeak('你好')).toBe(false)
    installSpeech([{ name: 'Linh', lang: 'vi-VN' }])
    expect(getVoiceState().status).toBe('no-chinese-voice')
  })
  it('speaks with the chosen voice, zh-CN language and the learner rate', async () => {
    const spoken = installSpeech([
      { name: 'Kangkang', lang: 'zh-CN' },
      { name: 'Xiaoxiao', lang: 'zh-CN' },
    ])
    setPrefs({ gender: 'male', rate: 0.7 })
    expect(canSpeak('你好')).toBe(true)
    await speak('你好')
    expect(spoken).toEqual([{ text: '你好', lang: 'zh-CN', rate: 0.7, voice: 'Kangkang' }])
  })
  it('clamps the rate and persists preferences', () => {
    setPrefs({ rate: 9 })
    expect(getPrefs().rate).toBe(1.5)
    setPrefs({ rate: 0.1 })
    expect(getPrefs().rate).toBe(0.5)
    expect(JSON.parse(window.localStorage.getItem('bloomingo.speech.v1')!)).toMatchObject({ rate: 0.5 })
  })
})
