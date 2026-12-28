import { useMemo, useState } from 'react'
import { Py } from '@/features/pinyin-toggle/PinyinToggle'
import { Check, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { AudioButton } from '@/features/practice/AudioButton'
import { cn } from '@/utils/cn'
import { createRng, shuffle, type Question } from './quiz'

type Props = { question: Question; answered: number | undefined; onAnswer: (i: number) => void; label?: string }

/** Stable per-question shuffle (same order on re-render). */
const seedOf = (id: string) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

function Feedback({ question, answered }: { question: Question; answered: number | undefined }) {
  if (answered === undefined) return null
  const ok = answered === question.answerIndex
  return (
    <p aria-live="polite" className={cn('mt-4 rounded-2xl p-4 text-[15px] leading-relaxed ring-1', ok ? 'bg-mint-100 ring-mint-200' : 'bg-butter-100 ring-butter-200')}>
      <span className="font-semibold">{ok ? 'Chính xác! ' : 'Chưa đúng. '}</span>
      {question.explanation}
    </p>
  )
}

const isZh = (s: string) => /\p{Script=Han}/u.test(s)

/** Put the items back in order (e.g. strokes of a character, numbers ascending, words of a sentence). */
export function OrderView({ question, answered, onAnswer, label = 'Luyện tập' }: Props) {
  const tiles = useMemo(() => {
    const t = shuffle(question.options.map((o, i) => ({ o, i })), createRng(seedOf(question.id)))
    return t.every((x, k) => x.i === k) ? [...t].reverse() : t
  }, [question])
  const [picked, setPicked] = useState<number[]>([])
  const reveal = answered !== undefined
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-blossom-700">{label} · Sắp xếp</legend>
      <p className="mt-1 text-xl font-extrabold text-ink">{question.prompt}</p>
      {question.audio && <AudioButton className="mt-3" text={question.audio} label="đoạn cần nghe" />}
      {question.promptZh && (
        <p lang="zh-CN" className="mt-3 font-hanzi text-5xl text-ink">
          {question.promptZh}
        </p>
      )}
      <ol aria-label="Thứ tự bạn chọn" className="mt-4 flex min-h-12 flex-wrap gap-2 rounded-2xl bg-cream p-3 ring-1 ring-line">
        {picked.length === 0 && <li className="text-sm text-ink-muted">Chạm vào các thẻ bên dưới theo đúng thứ tự</li>}
        {picked.map((k, n) => (
          <li key={n} className="rounded-xl bg-surface px-3 py-1.5 font-semibold ring-1 ring-blossom-300">
            <span className="mr-1 text-xs text-ink-muted">{n + 1}.</span>
            <span lang={isZh(tiles[k]!.o) ? 'zh-CN' : undefined} className={isZh(tiles[k]!.o) ? 'font-hanzi text-lg' : ''}>
              {tiles[k]!.o}
            </span>
          </li>
        ))}
      </ol>
      <div role="group" aria-label="Thẻ cần sắp xếp" className="mt-3 flex flex-wrap gap-2">
        {tiles.map((t, k) => (
          <button
            key={k}
            type="button"
            disabled={reveal || picked.includes(k)}
            onClick={() => setPicked((p) => [...p, k])}
            className="rounded-xl bg-surface px-3 py-2 font-semibold ring-1 ring-line transition hover:ring-blossom-300 disabled:opacity-40"
          >
            <span lang={isZh(t.o) ? 'zh-CN' : undefined} className={isZh(t.o) ? 'font-hanzi text-xl' : ''}>
              {t.o}
            </span>
          </button>
        ))}
      </div>
      {!reveal && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" variant="ghost" disabled={picked.length === 0} onClick={() => setPicked((p) => p.slice(0, -1))}>
            <Undo2 className="size-4" aria-hidden="true" />
            Bỏ thẻ cuối
          </Button>
          <Button size="sm" disabled={picked.length !== tiles.length} onClick={() => onAnswer(picked.map((k) => tiles[k]!.o).join('\u0001') === question.options.join('\u0001') ? 1 : 0)}>
            <Check className="size-4" aria-hidden="true" />
            Kiểm tra
          </Button>
        </div>
      )}
      {reveal && answered !== question.answerIndex && (
        <p className="mt-3 text-sm">
          Thứ tự đúng:{' '}
          {question.options.map((o, i) => (
            <span key={i} lang={isZh(o) ? 'zh-CN' : undefined} className={isZh(o) ? 'font-hanzi' : 'font-semibold'}>
              {i > 0 && ' → '}
              {o}
            </span>
          ))}
        </p>
      )}
      <Feedback question={question} answered={answered} />
    </fieldset>
  )
}

/** Connect each item on the left with its partner on the right. Correct only if no wrong attempt. */
export function MatchView({ question, answered, onAnswer, label = 'Luyện tập' }: Props) {
  const pairs = useMemo(() => question.pairs ?? [], [question])
  const right = useMemo(() => shuffle(pairs.map((p, i) => ({ text: p[1], i })), createRng(seedOf(question.id) + 1)), [question, pairs])
  const [selected, setSelected] = useState<number | null>(null)
  const [matched, setMatched] = useState<number[]>([])
  const [mistakes, setMistakes] = useState(0)
  const [wrong, setWrong] = useState<number | null>(null)
  const reveal = answered !== undefined
  const pick = (i: number) => {
    if (selected === null || matched.includes(i)) return
    if (i === selected) {
      const next = [...matched, i]
      setMatched(next)
      setSelected(null)
      setWrong(null)
      if (next.length === pairs.length) onAnswer(mistakes === 0 ? 1 : 0)
    } else {
      setMistakes((m) => m + 1)
      setWrong(i)
    }
  }
  const cell = (text: string, py?: string) => (
    <span className="block">
      <span lang={isZh(text) ? 'zh-CN' : undefined} className={isZh(text) ? 'block font-hanzi text-xl font-normal' : ''}>
        {text}
      </span>
      {py && <Py className="mt-0.5 text-sm">{py}</Py>}
    </span>
  )
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-blossom-700">{label} · Nối đáp án</legend>
      <p className="mt-1 text-xl font-extrabold text-ink">{question.prompt}</p>
      <p className="mt-1 text-xs text-ink-muted" aria-live="polite">
        Chọn một ô bên trái rồi chọn ô tương ứng bên phải · đã nối {matched.length}/{pairs.length} · sai {mistakes}
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <ul className="flex flex-col gap-2" aria-label="Cột trái">
          {pairs.map((p, i) => (
            <li key={i}>
              <button
                type="button"
                disabled={reveal || matched.includes(i)}
                aria-pressed={selected === i}
                onClick={() => {
                  setSelected(i)
                  setWrong(null)
                }}
                className={cn(
                  'min-h-12 w-full rounded-2xl px-3 py-2 text-sm font-semibold ring-1 transition disabled:cursor-default',
                  matched.includes(i) ? 'bg-mint-100 text-mint-700 ring-mint-200' : selected === i ? 'bg-blossom-600 text-white ring-blossom-600' : 'bg-surface ring-line hover:ring-blossom-300',
                )}
              >
                {cell(p[0])}
              </button>
            </li>
          ))}
        </ul>
        <ul className="flex flex-col gap-2" aria-label="Cột phải">
          {right.map((r) => (
            <li key={r.i}>
              <button
                type="button"
                disabled={reveal || matched.includes(r.i) || selected === null}
                onClick={() => pick(r.i)}
                className={cn(
                  'min-h-12 w-full rounded-2xl px-3 py-2 text-sm font-semibold ring-1 transition disabled:cursor-default',
                  matched.includes(r.i) ? 'bg-mint-100 text-mint-700 ring-mint-200' : wrong === r.i ? 'bg-blossom-100 ring-blossom-300' : 'bg-surface ring-line hover:ring-blossom-300',
                )}
              >
                {cell(r.text, question.pairPinyin?.[r.i])}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <Feedback question={question} answered={answered} />
    </fieldset>
  )
}
