import type { ReactNode } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { setShowPinyin } from '@/services/preferences/pinyinDisplay'
import { useShowPinyin } from './useShowPinyin'
import { cn } from '@/utils/cn'


/** "Ẩn Pinyin" / "Hiện Pinyin" — one setting for the whole app, saved on this device. */
export function PinyinToggle({ className }: { className?: string }) {
  const show = useShowPinyin()
  const Icon = show ? EyeOff : Eye
  return (
    <button
      type="button"
      aria-pressed={show}
      onClick={() => setShowPinyin(!show)}
      className={cn(
        'inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold ring-1 transition',
        show ? 'bg-lilac-100 text-lilac-700 ring-lilac-200 hover:bg-lilac-200' : 'bg-surface text-ink-muted ring-line hover:text-ink',
        className,
      )}
    >
      <Icon className="size-4" aria-hidden="true" />
      {show ? 'Ẩn Pinyin' : 'Hiện Pinyin'}
    </button>
  )
}

/** Pinyin that follows the learner's show/hide choice (renders nothing when hidden). */
export function Py({ children, className }: { children: ReactNode; className?: string }) {
  const show = useShowPinyin()
  if (!show || !children) return null
  return <span className={cn('block font-semibold text-blossom-700', className)}>{children}</span>
}
