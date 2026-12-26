import { useEffect, useId, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Eye, Footprints, Pause, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion'
import { cn } from '@/utils/cn'
import { hasStrokeData, loadStrokeData, STROKE_DATA_CREDIT, type CharacterStrokeJson } from './strokeOrder'
import { LABEL_RADIUS, placeStrokeLabels } from './strokeLabels'
import { startRegion, STROKE_NAME_CREDIT, strokeNamesOf, strokeSteps, strokeTerms } from './strokeNames'

/**
 * Stroke-by-stroke analysis of one character (like a printed stroke-order sheet): every stroke is drawn
 * from Make Me a Hanzi outlines, numbered at its starting point, with an arrow along its median
 * (the real writing direction). Strokes can be revealed one at a time; selecting a stroke explains it.
 * Nothing is hand-drawn: shapes, order and arrows all come from the dataset.
 */
const COLORS = { done: '#7fb48f', dim: '#cfe3d6', current: '#c2588a', todo: '#f3ece5', arrow: '#ffffff', label: '#34313a' }

function StrokeInfo({ hanzi, index, data }: { hanzi: string; index: number; data: CharacterStrokeJson }) {
  const names = strokeNamesOf(hanzi)
  const name = names?.[index]
  const median = data.medians[index]!
  return (
    <div aria-live="polite" className="rounded-2xl bg-cream p-4 text-sm ring-1 ring-line">
      <p className="text-xs font-semibold text-ink-muted">
        Nét {index + 1}/{data.strokes.length}
      </p>
      {name ? (
        <>
          {strokeTerms(name).map((t, i) => (
            <p key={t.zh} className="mt-1">
              {i > 0 && <span className="text-ink-muted">hoặc </span>}
              <span lang="zh-CN" className="font-hanzi text-xl">
                {t.zh}
              </span>{' '}
              {t.pinyin && <span className="font-semibold text-blossom-700">{t.pinyin}</span>}
              {t.vi && <span> — {t.vi}</span>}
              {t.composed && <span className="text-xs text-ink-muted"> (tên ghép từ tên nét cơ bản)</span>}
            </p>
          ))}
          {name.includes('|') && <p className="mt-1 text-xs text-ink-muted">Dữ liệu chưa phân biệt được hai tên nét này.</p>}
          <p className="mt-2">
            <span className="font-semibold">Đặt bút:</span> {startRegion(median[0]!)} (chấm tròn), viết theo mũi tên.
          </p>
          {!name.includes('|') && (
            <ol className="mt-1 list-inside list-decimal">
              {strokeSteps(name).map((s, i) => (
                <li key={i}>
                  <span className="font-semibold">{s.vi}</span>
                  {s.how ? `: ${s.how.charAt(0).toLowerCase()}${s.how.slice(1)}` : ''}
                </li>
              ))}
            </ol>
          )}
        </>
      ) : (
        <p className="mt-1 text-ink-muted">Chưa có tên nét cho chữ này trong dữ liệu (thường là dạng bộ thủ). Hãy viết theo số thứ tự và mũi tên.</p>
      )}
    </div>
  )
}

export function StrokeBreakdown({ hanzi, compact = false }: { hanzi: string; compact?: boolean }) {
  const reduced = usePrefersReducedMotion()
  const markerId = useId().replace(/:/g, '')
  const [data, setData] = useState<CharacterStrokeJson | null>(null)
  const [failed, setFailed] = useState(false)
  /** null = whole character (overview); k = step mode showing strokes 1…k. */
  const [shown, setShown] = useState<number | null>(null)
  const [selected, setSelected] = useState(0)
  const [playing, setPlaying] = useState(false)
  const total = data?.strokes.length ?? 0
  const labels = useMemo(() => (data ? placeStrokeLabels(data.medians) : []), [data])

  useEffect(() => {
    let cancelled = false
    if (!hasStrokeData(hanzi)) return
    loadStrokeData(hanzi).then(
      (d) => !cancelled && setData(d),
      () => !cancelled && setFailed(true),
    )
    return () => {
      cancelled = true
    }
  }, [hanzi])

  useEffect(() => {
    if (!playing || !total) return
    const id = window.setTimeout(
      () => {
        const next = (shown ?? 0) + 1
        if (next > total) return setPlaying(false)
        setShown(next)
        setSelected(next - 1)
      },
      shown === null || shown === 0 ? 150 : 1000,
    )
    return () => window.clearTimeout(id)
  }, [playing, shown, total])

  if (!hasStrokeData(hanzi)) return <p className="text-xs text-ink-muted">Chưa có dữ liệu thứ tự nét cho chữ này.</p>
  if (failed)
    return (
      <p role="alert" className="text-sm text-ink-muted">
        Không tải được dữ liệu nét. Kiểm tra kết nối rồi mở lại.
      </p>
    )
  if (!data)
    return (
      <p role="status" className="text-sm text-ink-muted">
        Đang tải phân tích nét…
      </p>
    )

  const stepMode = shown !== null
  const visible = shown ?? total
  const names = strokeNamesOf(hanzi)
  const finished = stepMode && visible >= total && !playing
  const goTo = (k: number) => {
    setPlaying(false)
    const next = Math.min(total, Math.max(1, k))
    setShown(next)
    setSelected(next - 1)
  }
  const replay = () => {
    if (reduced) return goTo(1)
    setShown(0)
    setSelected(0)
    setPlaying(true)
  }
  const fill = (i: number) => (i >= visible ? COLORS.todo : i === selected ? COLORS.current : COLORS.dim)

  return (
    <div className={cn('grid gap-4', !compact && 'md:grid-cols-[minmax(0,22rem)_1fr]')}>
      <figure className="flex flex-col items-center gap-3">
        <svg
          viewBox="0 0 1024 1024"
          role="img"
          aria-label={`Phân tích thứ tự viết chữ ${hanzi}: ${total} nét${names ? ` — ${names.map((n, i) => `${i + 1}. ${n.split('|')[0]}`).join(', ')}` : ''}`}
          className={cn('w-full rounded-2xl bg-surface ring-2 ring-blossom-200', compact ? 'max-w-60' : 'max-w-80')}
        >
          <defs>
            <marker id={markerId} viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10 z" fill={COLORS.arrow} stroke={COLORS.label} strokeOpacity="0.4" strokeWidth="1" />
            </marker>
          </defs>
          <g stroke="currentColor" className="text-blossom-200" strokeWidth="5" strokeDasharray="14 14" fill="none">
            <line x1="512" y1="0" x2="512" y2="1024" />
            <line x1="0" y1="512" x2="1024" y2="512" />
            <line x1="0" y1="0" x2="1024" y2="1024" />
            <line x1="1024" y1="0" x2="0" y2="1024" />
          </g>
          <g transform="translate(0, 900) scale(1, -1)">
            {data.strokes.map((d, i) => (
              <path
                key={i}
                d={d}
                fill={fill(i)}
                // Same-colour outline makes thin outlines easier to see without changing the stroke's path.
                stroke={fill(i)}
                strokeWidth="20"
                strokeLinejoin="round"
                className="cursor-pointer transition-colors"
                onClick={() => {
                  setPlaying(false)
                  setSelected(i)
                }}
              />
            ))}
            {data.medians.map((m, i) => {
              if (i >= visible) return null
              const active = i === selected
              return (
                <g key={i} pointerEvents="none" opacity={active ? 1 : 0.55}>
                  <polyline
                    points={m.map((p) => p.join(',')).join(' ')}
                    fill="none"
                    stroke={COLORS.label}
                    strokeOpacity="0.35"
                    strokeWidth={active ? 15 : 11}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <polyline
                    points={m.map((p) => p.join(',')).join(' ')}
                    fill="none"
                    stroke={COLORS.arrow}
                    strokeOpacity="0.95"
                    strokeWidth={active ? 8 : 6}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    markerEnd={`url(#${markerId})`}
                  />
                  <circle cx={m[0]![0]} cy={m[0]![1]} r={active ? 17 : 13} fill={COLORS.arrow} stroke={COLORS.label} strokeOpacity="0.35" strokeWidth="4" />
                </g>
              )
            })}
          </g>
          {labels.map((l, i) => {
            if (i >= visible) return null
            const active = i === selected
            // Leader line from the number to the stroke's starting point, so each number maps to one stroke.
            const d = Math.hypot(l.sx - l.x, l.sy - l.y) || 1
            const ex = l.x + ((l.sx - l.x) / d) * LABEL_RADIUS
            const ey = l.y + ((l.sy - l.y) / d) * LABEL_RADIUS
            return (
              <g
                key={`n${i}`}
                className="cursor-pointer"
                onClick={() => {
                  setPlaying(false)
                  setSelected(i)
                }}
              >
                <line x1={ex} y1={ey} x2={l.sx} y2={l.sy} stroke={active ? COLORS.current : COLORS.label} strokeOpacity={active ? 0.9 : 0.35} strokeWidth="5" strokeDasharray="10 8" />
                <circle cx={l.x} cy={l.y} r={LABEL_RADIUS} fill={active ? COLORS.current : '#ffffff'} stroke={active ? COLORS.current : COLORS.label} strokeOpacity={active ? 1 : 0.3} strokeWidth="4" />
                <text x={l.x} y={l.y + 17} textAnchor="middle" fontSize="48" fontWeight="800" fill={active ? '#ffffff' : COLORS.label}>
                  {i + 1}
                </text>
              </g>
            )
          })}
        </svg>
        <figcaption aria-live="polite" className="text-center text-xs font-semibold text-ink-muted">
          {stepMode ? (finished ? `Hoàn thành chữ ${hanzi} — ${total} nét` : `Bước ${visible}/${total}: nét ${visible}`) : `${total} nét · chạm vào một số hoặc một nét để xem giải thích`}
        </figcaption>
        {stepMode && (
          <ol aria-label="Các bước viết" className="flex max-w-full flex-wrap items-center justify-center gap-1 text-[11px] font-semibold">
            {Array.from({ length: total }, (_, i) => (
              <li key={i} className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => goTo(i + 1)}
                  aria-current={i + 1 === visible ? 'step' : undefined}
                  className={cn('rounded-full px-2 py-0.5 ring-1', i + 1 === visible ? 'bg-blossom-600 text-white ring-blossom-600' : i < visible ? 'bg-mint-100 text-mint-700 ring-mint-200' : 'text-ink-muted ring-line')}
                >
                  Nét {i + 1}
                </button>
                <span aria-hidden="true" className="text-ink-muted">
                  →
                </span>
              </li>
            ))}
            <li className={cn('rounded-full px-2 py-0.5 ring-1', finished ? 'bg-mint-600 text-white ring-mint-600' : 'text-ink-muted ring-line')}>Hoàn thành</li>
          </ol>
        )}
        <div className="flex flex-wrap justify-center gap-2">
          {stepMode ? (
            <>
              <Button size="sm" variant="ghost" disabled={visible <= 1} onClick={() => goTo(visible - 1)} aria-label="Nét trước">
                <ChevronLeft className="size-4" aria-hidden="true" />
              </Button>
              <Button size="sm" variant="secondary" disabled={visible >= total && !playing} onClick={() => goTo(visible + 1)}>
                Nét tiếp theo
                <ChevronRight className="size-4" aria-hidden="true" />
              </Button>
            </>
          ) : (
            <Button size="sm" variant="secondary" onClick={() => goTo(1)}>
              <Footprints className="size-4" aria-hidden="true" />
              Xem từng bước
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => (playing ? setPlaying(false) : replay())}>
            {playing ? <Pause className="size-4" aria-hidden="true" /> : <RotateCcw className="size-4" aria-hidden="true" />}
            {playing ? 'Tạm dừng' : 'Xem lại quá trình viết'}
          </Button>
          {stepMode && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setPlaying(false)
                setShown(null)
              }}
            >
              <Eye className="size-4" aria-hidden="true" />
              Xem toàn bộ
            </Button>
          )}
        </div>
      </figure>
      <div className="flex flex-col gap-3">
        <ol aria-label={`Các nét của chữ ${hanzi}`} className="flex flex-wrap gap-1.5">
          {data.strokes.map((_, i) => {
            const n = names?.[i]
            const t = n ? strokeTerms(n)[0] : undefined
            return (
              <li key={i}>
                <button
                  type="button"
                  aria-pressed={i === selected}
                  onClick={() => {
                    setPlaying(false)
                    setSelected(i)
                  }}
                  className={cn(
                    'rounded-full px-2.5 py-1 text-xs font-semibold ring-1 transition',
                    i === selected ? 'bg-blossom-600 text-white ring-blossom-600' : 'bg-surface text-ink ring-line hover:ring-blossom-300',
                  )}
                >
                  {i + 1}
                  {n && (
                    <>
                      {' · '}
                      <span lang="zh-CN">{n.split('|')[0]}</span>
                      {t?.vi ? ` ${t.vi}` : ''}
                    </>
                  )}
                </button>
              </li>
            )
          })}
        </ol>
        <StrokeInfo hanzi={hanzi} index={selected} data={data} />
        <p className="text-xs text-ink-muted">
          {STROKE_DATA_CREDIT}. {names ? STROKE_NAME_CREDIT + '. ' : ''}Cách viết từng thành phần theo tài liệu Chữ Hán.
        </p>
      </div>
    </div>
  )
}
