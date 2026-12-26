import { useState } from 'react'
import { Volume2 } from 'lucide-react'
import { canSpeak, speak, useSpeaking, useSpeechPrefs, useSpeechVoices } from '@/services/audio/speech'
import { cn } from '@/utils/cn'

/**
 * "Nghe" button: reads Chinese `text` through the speech service (pre-generated file if any, otherwise the
 * device's Mandarin voice). Renders nothing when the device cannot read Chinese (docs/07); pages show
 * <SpeechSupportNotice> instead. `src` plays a recorded file directly.
 */
export function AudioButton({ src, text, label, className }: { src?: string | null; text?: string | null; label: string; className?: string }) {
  useSpeechVoices() // re-render when voices load
  const [prefs] = useSpeechPrefs()
  const speaking = useSpeaking()
  const [failed, setFailed] = useState(false)
  const content = text?.trim()
  if (!src && !canSpeak(content)) return null
  const active = !!content && speaking === content
  const play = () => {
    setFailed(false)
    if (src) {
      const a = new Audio(src)
      a.playbackRate = prefs.rate
      void a.play().catch(() => setFailed(true))
    } else if (content) {
      speak(content, prefs).catch(() => setFailed(true))
    }
  }
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <button
        type="button"
        onClick={play}
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold ring-1 transition',
          active ? 'bg-sky-700 text-white ring-sky-700' : 'bg-sky-100 text-sky-700 ring-sky-200 hover:bg-sky-200',
        )}
        aria-label={`Nghe phát âm: ${label}`}
      >
        <Volume2 className={cn('size-4', active && 'animate-pulse')} aria-hidden="true" />
        {active ? 'Đang đọc' : 'Nghe'}
      </button>
      {failed && (
        <span role="alert" className="text-xs text-ink-muted">
          Không phát được âm thanh.
        </span>
      )}
    </span>
  )
}
