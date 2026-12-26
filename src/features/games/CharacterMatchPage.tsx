import { useMemo, useState } from 'react'
import { ArrowLeft, RotateCcw, Timer } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths } from '@/app/navigation'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { createRng } from '@/features/lessons/quiz'
import { vocabLibrary } from '@/features/vocabulary/library'
import { useLearnerData } from '@/hooks/useLearnerData'
import { usePageTitle } from '@/hooks/usePageTitle'
import { cn } from '@/utils/cn'
import { buildRound, PAIRS, type MatchMode } from './matchGame'

export const GAME_MODULE_ID = 'games'
/** Wall-clock time, read only inside event handlers. */
const nowMs = () => Date.now()

export function CharacterMatchPage() {
  usePageTitle('Character Match')
  const { progress, recordPractice } = useLearnerData()
  const pool = useMemo(() => vocabLibrary.filter((v) => progress.learnedWordIds.includes(v.id)), [progress.learnedWordIds])
  const [mode, setMode] = useState<MatchMode>('meaning')
  const [seed, setSeed] = useState<number | null>(null)
  const round = useMemo(() => (seed === null ? null : buildRound(pool, mode, createRng(seed))), [seed, pool, mode])
  const [selected, setSelected] = useState<string | null>(null)
  const [matched, setMatched] = useState<string[]>([])
  const [mistakes, setMistakes] = useState(0)
  const [wrong, setWrong] = useState<string | null>(null)
  const [startedAt, setStartedAt] = useState(0)
  const [seconds, setSeconds] = useState<number | null>(null)

  const start = (m: MatchMode) => {
    setMode(m)
    setSeed(nowMs())
    setSelected(null)
    setMatched([])
    setMistakes(0)
    setWrong(null)
    setSeconds(null)
    setStartedAt(nowMs())
  }

  const pickRight = (id: string) => {
    if (!selected || matched.includes(id)) return
    if (id === selected) {
      const next = [...matched, id]
      setMatched(next)
      setSelected(null)
      setWrong(null)
      if (next.length === PAIRS) {
        setSeconds(Math.max(1, Math.round((nowMs() - startedAt) / 1000)))
        recordPractice(GAME_MODULE_ID, { correct: PAIRS, total: PAIRS + mistakes })
      }
    } else {
      setMistakes((n) => n + 1)
      setWrong(id)
    }
  }

  const header = (
    <>
      <Link to={paths.games} className="inline-flex w-fit items-center gap-1.5 rounded-full px-1 text-sm font-semibold text-ink-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Trò chơi
      </Link>
      <PageHeader eyebrow="Trò chơi" title="Character Match" description={`Ghép ${PAIRS} cặp chữ Hán với nghĩa hoặc Pinyin — chỉ dùng các mục bạn đã đánh dấu “Đã nhớ”.`} />
    </>
  )

  if (pool.length < PAIRS || (seed !== null && !round)) {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <Card className="flex flex-col items-start gap-3">
          <p>
            Cần ít nhất {PAIRS} mục đã nhớ (với nghĩa/Pinyin khác nhau) để chơi. Bạn đang có {pool.length} mục. Hãy lật flashcard ở Từ vựng hoặc Chữ Hán và đánh dấu “Đã nhớ”.
          </p>
          <ButtonLink to={`${paths.learnModule('vocabulary')}?tab=flashcard`}>Mở Flashcard Từ vựng</ButtonLink>
        </Card>
      </div>
    )
  }

  if (!round) {
    return (
      <div className="flex flex-col gap-6">
        {header}
        <Card className="flex flex-col items-start gap-3">
          <p>Bạn có {pool.length} mục đã nhớ. Chọn kiểu ghép:</p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => start('meaning')}>Chữ Hán – nghĩa</Button>
            <Button variant="secondary" onClick={() => start('pinyin')}>
              Chữ Hán – Pinyin
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  const done = matched.length === PAIRS
  const label = (v: (typeof round.left)[number]) => (mode === 'meaning' ? v.meaningVi : v.pinyin)

  return (
    <div className="flex flex-col gap-6">
      {header}
      <Card>
        <p className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-ink-muted" aria-live="polite">
          <span>
            Đã ghép {matched.length}/{PAIRS} · Sai {mistakes}
          </span>
          {selected ? <span>Chọn {mode === 'meaning' ? 'nghĩa' : 'Pinyin'} cho chữ đang chọn</span> : !done && <span>Chọn một chữ Hán ở cột trái</span>}
        </p>
        {done ? (
          <div className="flex flex-col items-center gap-3 text-center">
            <p className="font-display text-2xl font-black">Hoàn thành!</p>
            <p className="flex items-center gap-1.5 text-ink-muted">
              <Timer className="size-4" aria-hidden="true" />
              {seconds} giây · {mistakes} lần ghép sai
            </p>
            <p className="text-xs text-ink-muted">Kết quả được lưu vào phần luyện tập (không cộng XP).</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button onClick={() => start(mode)}>
                <RotateCcw className="size-4" aria-hidden="true" />
                Chơi lại
              </Button>
              <Button variant="secondary" onClick={() => setSeed(null)}>
                Đổi kiểu ghép
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-6">
            <ul className="flex flex-col gap-2" aria-label="Chữ Hán">
              {round.left.map((v) => (
                <li key={v.id}>
                  <button
                    type="button"
                    disabled={matched.includes(v.id)}
                    aria-pressed={selected === v.id}
                    aria-label={`Chữ ${v.hanzi}`}
                    onClick={() => {
                      setSelected(v.id)
                      setWrong(null)
                    }}
                    className={cn(
                      'w-full rounded-2xl px-3 py-3 font-hanzi text-2xl ring-1 transition disabled:cursor-default',
                      matched.includes(v.id) ? 'bg-mint-100 text-mint-700 ring-mint-200' : selected === v.id ? 'bg-blossom-600 text-white ring-blossom-600' : 'bg-surface ring-line hover:ring-blossom-300',
                    )}
                  >
                    <span lang="zh-CN">{v.hanzi}</span>
                  </button>
                </li>
              ))}
            </ul>
            <ul className="flex flex-col gap-2" aria-label={mode === 'meaning' ? 'Nghĩa' : 'Pinyin'}>
              {round.right.map((v) => (
                <li key={v.id}>
                  <button
                    type="button"
                    disabled={matched.includes(v.id) || !selected}
                    onClick={() => pickRight(v.id)}
                    className={cn(
                      'min-h-14 w-full rounded-2xl px-3 py-2 text-sm font-semibold ring-1 transition disabled:cursor-default',
                      matched.includes(v.id) ? 'bg-mint-100 text-mint-700 ring-mint-200' : wrong === v.id ? 'bg-blossom-100 ring-blossom-300' : 'bg-surface ring-line hover:ring-blossom-300',
                    )}
                  >
                    {label(v)}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>
    </div>
  )
}
