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

/**
 * Speak a reply in Mandarin (zh-CN) through the browser's speech recognition, when the browser has it.
 * `onText` also receives every alternative the recogniser offers (up to `maxAlternatives`), best first.
 */
export function useSpeechInput(onText: (text: string, alternatives: string[]) => void, maxAlternatives = 1) {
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
    r.maxAlternatives = maxAlternatives
    r.onresult = (e) => {
      const first = e.results[0]
      const alternatives = first ? Array.from({ length: first.length }, (_, k) => first[k]?.transcript ?? '').filter(Boolean) : []
      if (alternatives[0]) onText(alternatives[0], alternatives)
    }
    r.onerror = (e) =>
      setError(
        e.error === 'not-allowed' || e.error === 'service-not-allowed'
          ? 'Trình duyệt chưa cho phép dùng micro.'
          : e.error === 'network'
            ? 'Không kết nối được dịch vụ nhận dạng giọng nói của trình duyệt (cần mạng).'
            : e.error === 'aborted'
              ? null
              : 'Không nghe rõ giọng nói, hãy thử lại.',
      )
    r.onend = () => setListening(false)
    rec.current = r
    setListening(true)
    r.start()
  }, [Ctor, onText, maxAlternatives])
  const stop = useCallback(() => rec.current?.abort(), [])
  return { supported: !!Ctor, listening, error, start, stop }
}
