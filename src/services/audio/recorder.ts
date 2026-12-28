import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Microphone recording for the Nói (speaking) module. Opt-in only: the browser asks for permission the first
 * time the learner presses "Ghi âm". Recordings stay in memory as blob URLs on this device — nothing is saved,
 * uploaded or scored — and are released when replaced or when the page closes.
 */
export type RecorderStatus = 'idle' | 'requesting' | 'recording' | 'recorded' | 'denied' | 'unsupported' | 'error'

export const MAX_RECORDING_MS = 20_000

export const canRecord = () =>
  typeof window !== 'undefined' && typeof window.MediaRecorder !== 'undefined' && !!navigator.mediaDevices?.getUserMedia

export function useRecorder(maxMs = MAX_RECORDING_MS) {
  const [status, setStatus] = useState<RecorderStatus>(() => (canRecord() ? 'idle' : 'unsupported'))
  const [url, setUrl] = useState<string | null>(null)
  const recorder = useRef<MediaRecorder | null>(null)
  const stream = useRef<MediaStream | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const urlRef = useRef<string | null>(null)

  const releaseStream = () => {
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
    if (timer.current) clearTimeout(timer.current)
    timer.current = null
  }
  const setRecording = (next: string | null) => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    urlRef.current = next
    setUrl(next)
  }

  const stop = useCallback(() => {
    if (recorder.current?.state === 'recording') recorder.current.stop()
  }, [])

  /** Start recording; `onRecorded` runs once the recording is ready to play. */
  const start = useCallback(async (onRecorded?: () => void) => {
    if (!canRecord()) return setStatus('unsupported')
    setStatus('requesting')
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.current = s
      const chunks: Blob[] = []
      const r = new MediaRecorder(s)
      recorder.current = r
      r.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data)
      }
      r.onstop = () => {
        releaseStream()
        if (chunks.length === 0) return setStatus('error')
        setRecording(URL.createObjectURL(new Blob(chunks, { type: r.mimeType || chunks[0]!.type })))
        setStatus('recorded')
        onRecorded?.()
      }
      r.start()
      setStatus('recording')
      timer.current = setTimeout(() => stop(), maxMs)
    } catch (e) {
      releaseStream()
      const name = (e as { name?: string })?.name
      setStatus(name === 'NotAllowedError' || name === 'SecurityError' ? 'denied' : 'error')
    }
  }, [maxMs, stop])

  /** Forget the current recording (e.g. when moving to another sentence). */
  const reset = useCallback(() => {
    if (recorder.current?.state === 'recording') {
      recorder.current.onstop = null
      recorder.current.stop()
    }
    releaseStream()
    setRecording(null)
    setStatus((s) => (s === 'unsupported' || s === 'denied' ? s : 'idle'))
  }, [])

  useEffect(
    () => () => {
      if (recorder.current?.state === 'recording') {
        recorder.current.onstop = null
        recorder.current.stop()
      }
      releaseStream()
      if (urlRef.current) URL.revokeObjectURL(urlRef.current)
    },
    [],
  )

  return { status, url, start, stop, reset }
}
