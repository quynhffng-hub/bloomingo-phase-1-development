import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type HanziWriter from 'hanzi-writer'
import { ArrowRight, Check, Eraser, Eye, EyeOff, Lightbulb, PenLine, RotateCcw, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ProgressBar } from '@/components/ui/Progress'
import { AudioButton } from '@/features/practice/AudioButton'
import { useLearnerData } from '@/hooks/useLearnerData'
import { cn } from '@/utils/cn'
import { toneLabel } from '@/utils/pinyin'
import type { CharacterEntry } from './characters'
import { GridBox, StrokeOrderAnimation } from './StrokeDiagrams'
import { createWriter, type WriterStatus } from './writer'
import { hasStrokeData, strokeCountOf } from './strokeOrder'

type Point = { x: number; y: number }

/**
 * Canvas tracing pad. The learner traces over a faint glyph on a 米字格 grid and grades themselves —
 * there is no automatic handwriting recognition. Works with mouse, touch and pen (pointer events).
 */
export function TracingCanvas({ hanzi, showGuide }: { hanzi: string; showGuide: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const strokes = useRef<Point[][]>([])
  const drawing = useRef(false)
  const [count, setCount] = useState(0)

  const redraw = () => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.lineWidth = canvas.width / 28
    ctx.strokeStyle = '#3b2f4a'
    for (const s of strokes.current) {
      ctx.beginPath()
      s.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)))
      if (s.length === 1 && s[0]) ctx.lineTo(s[0].x + 0.1, s[0].y + 0.1)
      ctx.stroke()
    }
  }

  // New character → empty pad.
  useEffect(() => {
    strokes.current = []
    redraw()
  }, [hanzi])

  const point = (e: PointerEvent<HTMLCanvasElement>): Point => {
    const canvas = e.currentTarget
    const r = canvas.getBoundingClientRect()
    return { x: ((e.clientX - r.left) / (r.width || 1)) * canvas.width, y: ((e.clientY - r.top) / (r.height || 1)) * canvas.height }
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative aspect-square w-full max-w-72 touch-none select-none overflow-hidden rounded-2xl bg-surface ring-2 ring-blossom-200">
        <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 size-full">
          <g stroke="currentColor" className="text-blossom-200" strokeWidth="0.5" strokeDasharray="2 2" fill="none">
            <line x1="50" y1="0" x2="50" y2="100" />
            <line x1="0" y1="50" x2="100" y2="50" />
            <line x1="0" y1="0" x2="100" y2="100" />
            <line x1="100" y1="0" x2="0" y2="100" />
          </g>
        </svg>
        {showGuide && (
          <span lang="zh-CN" aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center font-hanzi text-[11rem] leading-none text-ink/15">
            {hanzi}
          </span>
        )}
        <canvas
          ref={ref}
          width={480}
          height={480}
          aria-label={`Ô luyện viết chữ ${hanzi}. Dùng chuột, ngón tay hoặc bút để tô theo chữ mờ.`}
          role="img"
          className="absolute inset-0 size-full cursor-crosshair"
          onPointerDown={(e) => {
            drawing.current = true
            e.currentTarget.setPointerCapture?.(e.pointerId)
            strokes.current.push([point(e)])
            setCount(strokes.current.length)
            redraw()
          }}
          onPointerMove={(e) => {
            if (!drawing.current) return
            strokes.current[strokes.current.length - 1]?.push(point(e))
            redraw()
          }}
          onPointerUp={() => (drawing.current = false)}
          onPointerLeave={() => (drawing.current = false)}
        />
      </div>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="ghost"
          disabled={count === 0}
          onClick={() => {
            strokes.current.pop()
            setCount(strokes.current.length)
            redraw()
          }}
        >
          <Undo2 className="size-4" aria-hidden="true" />
          Xóa nét cuối
        </Button>
        <Button
          size="sm"
          variant="ghost"
          disabled={count === 0}
          onClick={() => {
            strokes.current = []
            setCount(0)
            redraw()
          }}
        >
          <Eraser className="size-4" aria-hidden="true" />
          Xóa hết
        </Button>
      </div>
      <p className="text-xs text-ink-muted" aria-live="polite">
        Đã vẽ {count} nét
      </p>
    </div>
  )
}

/** A character passes the stroke-order check with at most this many wrong strokes. */
export const PASS_MAX_MISTAKES = 2

export interface StrokeQuizResult {
  hanzi: string
  totalMistakes: number
  passed: boolean
}

type Feedback = { kind: 'idle' | 'correct' | 'mistake' | 'done'; text: string }

/**
 * Write the character directly, stroke by stroke. Hanzi Writer compares each drawn stroke with the
 * dataset (shape, direction, order) and the learner gets feedback per stroke. After 3 misses on a stroke
 * the correct stroke is highlighted as a hint.
 */
export function StrokeQuiz({ hanzi, showOutline, onComplete }: { hanzi: string; showOutline: boolean; onComplete: (r: StrokeQuizResult) => void }) {
  const host = useRef<HTMLDivElement>(null)
  const writer = useRef<HanziWriter | null>(null)
  const done = useRef(onComplete)
  const [status, setStatus] = useState<WriterStatus>('loading')
  const [stroke, setStroke] = useState(0)
  const [mistakes, setMistakes] = useState(0)
  const [feedback, setFeedback] = useState<Feedback>({ kind: 'idle', text: 'Viết nét đầu tiên vào ô.' })
  const [attempt, setAttempt] = useState(0)
  const total = strokeCountOf(hanzi) ?? 0
  const size = 288

  useEffect(() => {
    done.current = onComplete
  })

  useEffect(() => {
    const el = host.current
    if (!el) return
    let cancelled = false
    setStatus('loading')
    setStroke(0)
    setMistakes(0)
    setFeedback({ kind: 'idle', text: 'Viết nét đầu tiên vào ô.' })
    createWriter(el, hanzi, size, { showCharacter: false, showOutline, drawingWidth: 18 })
      .then((w) => {
        if (cancelled) return
        writer.current = w
        setStatus('ready')
        void w.quiz({
          leniency: 1,
          showHintAfterMisses: 3,
          onCorrectStroke: (d) => {
            setStroke(d.strokeNum + 1)
            setMistakes(d.totalMistakes)
            setFeedback({ kind: 'correct', text: `Đúng nét ${d.strokeNum + 1}/${total}.` })
          },
          onMistake: (d) => {
            setMistakes(d.totalMistakes)
            setFeedback({
              kind: 'mistake',
              text: d.isBackwards
                ? `Nét ${d.strokeNum + 1} đúng vị trí nhưng ngược hướng — viết lại theo hướng đúng.`
                : `Chưa đúng nét ${d.strokeNum + 1} (sai thứ tự hoặc hình nét).${d.mistakesOnStroke >= 3 ? ' Nét đúng đang được tô sáng.' : ''}`,
            })
          },
          onComplete: ({ totalMistakes }) => {
            const passed = totalMistakes <= PASS_MAX_MISTAKES
            setFeedback({ kind: 'done', text: passed ? `Hoàn thành! ${totalMistakes} lỗi — đạt.` : `Hoàn thành với ${totalMistakes} lỗi — nên luyện thêm.` })
            done.current({ hanzi, totalMistakes, passed })
          },
        })
      })
      .catch(() => !cancelled && setStatus('error'))
    return () => {
      cancelled = true
      writer.current?.cancelQuiz()
      writer.current = null
      el.replaceChildren()
    }
  }, [hanzi, showOutline, attempt, total])

  return (
    <div className="flex flex-col items-center gap-3">
      <GridBox size={size} className="max-w-full touch-none select-none ring-2">
        <div ref={host} role="application" aria-label={`Ô viết chữ ${hanzi}: viết từng nét theo đúng thứ tự bằng chuột, ngón tay hoặc bút`} className="absolute inset-0" />
        {status === 'loading' && (
          <p role="status" className="absolute inset-0 grid place-items-center text-sm text-ink-muted">
            Đang tải dữ liệu nét…
          </p>
        )}
        {status === 'error' && (
          <p role="alert" className="absolute inset-0 grid place-items-center p-4 text-center text-sm text-ink-muted">
            Không tải được dữ liệu nét. Kiểm tra kết nối rồi bấm “Viết lại”.
          </p>
        )}
      </GridBox>
      <p
        aria-live="polite"
        className={cn(
          'min-h-10 max-w-xs rounded-2xl px-3 py-2 text-center text-sm font-semibold',
          feedback.kind === 'correct' && 'bg-mint-100 text-mint-700',
          feedback.kind === 'mistake' && 'bg-blossom-100 text-blossom-700',
          feedback.kind === 'done' && 'bg-butter-100 text-ink',
          feedback.kind === 'idle' && 'text-ink-muted',
        )}
      >
        {feedback.text}
      </p>
      <p className="text-xs text-ink-muted">
        Nét {stroke}/{total} · Lỗi: {mistakes}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button size="sm" variant="ghost" disabled={status !== 'ready' || stroke >= total} onClick={() => void writer.current?.highlightStroke(stroke)}>
          <Lightbulb className="size-4" aria-hidden="true" />
          Gợi ý nét tiếp
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setAttempt((a) => a + 1)}>
          <RotateCcw className="size-4" aria-hidden="true" />
          Viết lại
        </Button>
      </div>
    </div>
  )
}

/**
 * A writing session over a list of characters. Characters with stroke data are checked stroke by stroke
 * (pass = at most PASS_MAX_MISTAKES mistakes); the learner can switch to free tracing with self-grading.
 * Recorded as `hanzi` practice (no XP).
 */
export function WritingSession({ characters, moduleId, onExit }: { characters: CharacterEntry[]; moduleId: string; onExit: () => void }) {
  const { recordPractice } = useLearnerData()
  const [index, setIndex] = useState(0)
  const [good, setGood] = useState<string[]>([])
  const [showGuide, setShowGuide] = useState(true)
  const [freeMode, setFreeMode] = useState(false)
  const [result, setResult] = useState<StrokeQuizResult | null>(null)
  const char = characters[index]

  const grade = (ok: boolean) => {
    if (!char) return
    const next = ok ? [...good, char.hanzi] : good
    setGood(next)
    setResult(null)
    if (index === characters.length - 1) recordPractice(moduleId, { correct: next.length, total: characters.length })
    setIndex((i) => i + 1)
  }

  if (!char) {
    return (
      <div className="text-center">
        <p className="font-display text-2xl font-black">
          Viết đạt {good.length}/{characters.length} chữ
        </p>
        <p className="mt-2 text-sm text-ink-muted">Kết quả được lưu vào phần luyện tập của mục này (không cộng XP).</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Button
            onClick={() => {
              setIndex(0)
              setGood([])
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Luyện lại
          </Button>
          <Button variant="secondary" onClick={onExit}>
            Chọn bộ chữ khác
          </Button>
        </div>
      </div>
    )
  }

  const checkable = hasStrokeData(char.hanzi) && !freeMode
  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <button type="button" onClick={onExit} className="text-sm font-semibold text-ink-muted hover:text-ink">
          ← Thoát
        </button>
        <span className="ml-auto text-xs font-semibold text-ink-muted">
          Chữ {index + 1}/{characters.length}
        </span>
      </div>
      <ProgressBar value={(index / characters.length) * 100} label="Tiến trình luyện viết" className="mb-5" />
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,16rem)]">
        {checkable ? (
          <StrokeQuiz key={char.hanzi} hanzi={char.hanzi} showOutline={showGuide} onComplete={setResult} />
        ) : (
          <TracingCanvas hanzi={char.hanzi} showGuide={showGuide} />
        )}
        <div className="flex flex-col gap-3">
          <p className="flex items-center gap-3">
            <span lang="zh-CN" className="font-hanzi text-5xl">
              {char.hanzi}
            </span>
            <AudioButton text={char.hanzi} label={char.hanzi} />
          </p>
          {char.pinyin && (
            <p className="font-display text-xl font-black text-blossom-700">
              {char.pinyin} <span className="text-sm font-semibold text-ink-muted">· {toneLabel(char.tone)}</span>
            </p>
          )}
          {char.meanings.map((m) => (
            <p key={m}>{m}</p>
          ))}
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" onClick={() => setShowGuide((s) => !s)} aria-pressed={!showGuide}>
              {showGuide ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
              {showGuide ? 'Ẩn chữ mờ' : 'Hiện chữ mờ'}
            </Button>
            {hasStrokeData(char.hanzi) && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setFreeMode((f) => !f)
                  setResult(null)
                }}
              >
                <PenLine className="size-4" aria-hidden="true" />
                {freeMode ? 'Kiểm tra thứ tự nét' : 'Tô tự do'}
              </Button>
            )}
          </div>
          {hasStrokeData(char.hanzi) ? (
            <StrokeOrderAnimation key={char.hanzi} hanzi={char.hanzi} size={112} />
          ) : (
            <p className="rounded-2xl bg-cream p-3 text-xs text-ink-muted ring-1 ring-line">Chưa có dữ liệu thứ tự nét cho chữ này — chỉ luyện tô tự do.</p>
          )}
        </div>
      </div>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {checkable ? (
          <Button disabled={!result} onClick={() => grade(result?.passed ?? false)}>
            {index === characters.length - 1 ? 'Xem kết quả' : 'Chữ tiếp theo'}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        ) : (
          <>
            <Button variant="secondary" onClick={() => grade(false)}>
              <Undo2 className="size-4" aria-hidden="true" />
              Cần luyện thêm
            </Button>
            <Button onClick={() => grade(true)}>
              <Check className="size-4" aria-hidden="true" />
              Viết tốt
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
