import { useEffect, useRef, useState } from 'react'
import { ChevronRight, Play, RotateCcw } from 'lucide-react'
import type HanziWriter from 'hanzi-writer'
import { Button } from '@/components/ui/Button'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { cn } from '@/utils/cn'
import { hasStrokeData, strokeCountOf } from './strokeOrder'
import { createWriter, type WriterStatus } from './writer'

/** 米字格 practice grid used behind every stroke drawing. */
export function GridLines() {
  return (
    <g stroke="currentColor" className="text-blossom-200" strokeWidth="0.6" strokeDasharray="3 3" fill="none">
      <rect x="1" y="1" width="98" height="98" strokeDasharray="0" />
      <line x1="50" y1="1" x2="50" y2="99" />
      <line x1="1" y1="50" x2="99" y2="50" />
      <line x1="1" y1="1" x2="99" y2="99" />
      <line x1="99" y1="1" x2="1" y2="99" />
    </g>
  )
}

/** 米字格 grid drawn behind a Hanzi Writer box. */
export function GridBox({ size, children, className }: { size: number; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('relative shrink-0 rounded-2xl bg-surface ring-1 ring-blossom-200', className)} style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 size-full">
        <GridLines />
      </svg>
      {children}
    </div>
  )
}

/**
 * Stroke-order animation for any character in the stroke dataset: plays stroke by stroke, can step one
 * stroke at a time (the default with reduced motion), and shows "Nét k/n".
 */
export function StrokeOrderAnimation({ hanzi, size = 160 }: { hanzi: string; size?: number }) {
  const reduced = usePrefersReducedMotion()
  const host = useRef<HTMLDivElement>(null)
  const writer = useRef<HanziWriter | null>(null)
  const run = useRef(0)
  const [status, setStatus] = useState<WriterStatus>('loading')
  const [shown, setShown] = useState(0)
  const [playing, setPlaying] = useState(false)
  const total = strokeCountOf(hanzi) ?? 0

  const play = async () => {
    const w = writer.current
    if (!w) return
    const id = ++run.current
    setPlaying(true)
    await w.hideCharacter()
    setShown(0)
    for (let i = 0; i < total; i++) {
      if (run.current !== id || writer.current !== w) return
      await w.animateStroke(i)
      if (run.current !== id || writer.current !== w) return
      setShown(i + 1)
    }
    setPlaying(false)
  }

  const step = async () => {
    const w = writer.current
    if (!w) return
    run.current++
    setPlaying(false)
    let next = shown
    if (shown >= total) {
      await w.hideCharacter()
      next = 0
    }
    await w.animateStroke(next)
    setShown(next + 1)
  }

  useEffect(() => {
    const el = host.current
    if (!el || !hasStrokeData(hanzi)) return
    let cancelled = false
    createWriter(el, hanzi, size, { showCharacter: false })
      .then((w) => {
        if (cancelled) return
        writer.current = w
        setStatus('ready')
        if (!reduced) void play()
      })
      .catch(() => !cancelled && setStatus('error'))
    return () => {
      cancelled = true
      writer.current = null
      el.replaceChildren()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- recreate only when the character or size changes
  }, [hanzi, size])

  if (!hasStrokeData(hanzi)) return <p className="text-xs text-ink-muted">Chưa có dữ liệu thứ tự nét cho chữ này.</p>

  return (
    <figure className="flex flex-col items-center gap-2">
      <GridBox size={size}>
        <div ref={host} role="img" aria-label={`Hoạt ảnh thứ tự viết chữ ${hanzi}, ${total} nét`} className="absolute inset-0" />
        {status === 'loading' && (
          <p role="status" className="absolute inset-0 grid place-items-center text-xs text-ink-muted">
            Đang tải nét…
          </p>
        )}
        {status === 'error' && (
          <p role="alert" className="absolute inset-0 grid place-items-center p-2 text-center text-xs text-ink-muted">
            Không tải được dữ liệu nét. Kiểm tra kết nối rồi mở lại.
          </p>
        )}
      </GridBox>
      <figcaption className="text-xs font-semibold text-ink-muted" aria-live="polite">
        Nét {shown}/{total}
      </figcaption>
      <div className="flex gap-2">
        <Button size="sm" variant="secondary" disabled={status !== 'ready' || playing} onClick={() => void play()} aria-label={`Phát thứ tự viết chữ ${hanzi}`}>
          {shown >= total && total > 0 ? <RotateCcw className="size-4" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
          {shown >= total && total > 0 ? 'Xem lại' : 'Xem viết'}
        </Button>
        <Button size="sm" variant="ghost" disabled={status !== 'ready' || playing} onClick={() => void step()} aria-label={`Nét tiếp theo của chữ ${hanzi}`}>
          <ChevronRight className="size-4" aria-hidden="true" />
          Từng nét
        </Button>
      </div>
    </figure>
  )
}
