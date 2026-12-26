import { useCallback, useEffect, useRef, useState } from 'react'

/** Minimal typing for the browser Web Speech recognition API (Chrome/Edge/Safari; not in every browser). */
interface RecognitionResultEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>
}
interface Recognition {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  onresult: ((e: RecognitionResultEvent) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  start(): void
  abort(): void
}
type RecognitionCtor = new () => Recognition

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

/** Speak a reply in Mandarin (zh-CN) through the browser's speech recognition, when the browser has it. */
export function useSpeechInput(onText: (text: string) => void) {
  const Ctor = recognitionCtor()
  const [listening, setListening] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const rec = useRef<Recognition | null>(null)
  useEffect(() => () => rec.current?.abort(), [])
  const start = useCallback(() => {
    if (!Ctor) return
    setError(null)
    const r = new Ctor()
    r.lang = 'zh-CN'
    r.interimResults = false
    r.maxAlternatives = 1
    r.onresult = (e) => {
      const text = e.results[0]?.[0]?.transcript ?? ''
      if (text) onText(text)
    }
    r.onerror = (e) => setError(e.error === 'not-allowed' ? 'Trình duyệt chưa cho phép dùng micro.' : 'Không nhận được giọng nói, hãy thử lại.')
    r.onend = () => setListening(false)
    rec.current = r
    setListening(true)
    r.start()
  }, [Ctor, onText])
  const stop = useCallback(() => rec.current?.abort(), [])
  return { supported: !!Ctor, listening, error, start, stop }
}
