import { useMemo, useState } from 'react'
import { CalendarCheck, Check, RotateCcw, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ProgressBar } from '@/components/ui/Progress'
import { AudioButton } from '@/features/practice/AudioButton'
import { useLearnerData } from '@/hooks/useLearnerData'
import { dueReviewIds, REVIEW_INTERVAL_DAYS } from '@/services/progress/progress'
import { cn } from '@/utils/cn'
import { findVocab } from './library'

const MAX_PER_SESSION = 20

/** Spaced review of learned items that are due today (Leitner boxes; answers saved at the end). */
export function ReviewSession() {
  const { progress, recordReviews } = useLearnerData()
  const [started, setStarted] = useState(false)
  const [snapshot, setSnapshot] = useState<string[]>([])
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [answers, setAnswers] = useState<Array<{ id: string; remembered: boolean }>>([])
  const [saved, setSaved] = useState(false)

  const due = useMemo(() => dueReviewIds(progress).filter((id) => findVocab(id)), [progress])
  const tracked = Object.keys(progress.reviews).length
  const nextDue = Object.values(progress.reviews)
    .map((r) => r.due)
    .sort()[0]

  if (!started) {
    return (
      <div className="flex flex-col items-center gap-4 text-center">
        <CalendarCheck className="size-10 text-blossom-600" aria-hidden="true" />
        {tracked === 0 ? (
          <p className="max-w-md text-ink-muted">Chưa có mục nào để ôn. Hãy đánh dấu “Đã nhớ” trong Flashcard (Từ vựng, Chữ Hán) — mục đó sẽ được hẹn ôn lại sau 1 ngày.</p>
        ) : due.length === 0 ? (
          <p className="max-w-md text-ink-muted">
            Hôm nay không có mục đến hạn ôn. Đang theo dõi {tracked} mục
            {nextDue ? ` · lần ôn kế tiếp: ${new Date(nextDue).toLocaleDateString('vi-VN')}` : ''}.
          </p>
        ) : (
          <>
            <p className="font-display text-2xl font-black">{due.length} mục đến hạn ôn</p>
            <p className="max-w-md text-sm text-ink-muted">
              Nhớ → khoảng cách ôn dài dần ({Object.values(REVIEW_INTERVAL_DAYS).join(', ')} ngày). Quên → ôn lại từ ngày mai. Mỗi lượt tối đa {MAX_PER_SESSION} mục.
            </p>
            <Button
              onClick={() => {
                setSnapshot(due.slice(0, MAX_PER_SESSION))
                setIndex(0)
                setAnswers([])
                setSaved(false)
                setStarted(true)
              }}
            >
              Bắt đầu ôn tập
            </Button>
          </>
        )}
      </div>
    )
  }

  const id = snapshot[index]
  const item = id ? findVocab(id) : undefined
  if (!item) {
    const remembered = answers.filter((a) => a.remembered).length
    return (
      <div className="text-center">
        <p className="font-display text-2xl font-black">
          Nhớ {remembered}/{answers.length} mục
        </p>
        <p className="mt-2 text-sm text-ink-muted">{saved ? 'Đã lưu lịch ôn tiếp theo.' : ''}</p>
        <Button className="mt-5" variant="secondary" onClick={() => setStarted(false)}>
          <RotateCcw className="size-4" aria-hidden="true" />
          Xong
        </Button>
      </div>
    )
  }

  const grade = (remembered: boolean) => {
    const next = [...answers, { id: item.id, remembered }]
    setAnswers(next)
    setFlipped(false)
    if (index === snapshot.length - 1) {
      recordReviews(next)
      setSaved(true)
    }
    setIndex((i) => i + 1)
  }

  return (
    <div>
      <p className="mb-2 text-right text-xs font-semibold text-ink-muted">
        Mục {index + 1}/{snapshot.length} · hộp {progress.reviews[item.id]?.box ?? 1}
      </p>
      <ProgressBar value={(index / snapshot.length) * 100} label="Tiến trình ôn tập" className="mb-5" />
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={flipped ? 'Úp thẻ' : 'Lật thẻ để xem Pinyin và nghĩa'}
        className={cn(
          'grid min-h-56 w-full place-items-center rounded-3xl p-6 text-center ring-1 transition',
          flipped ? 'bg-mint-100 ring-mint-200' : 'bg-gradient-to-br from-blossom-100 to-lilac-100 ring-blossom-200',
        )}
      >
        <span>
          <span lang="zh-CN" className="block font-hanzi text-6xl text-ink">
            {item.hanzi}
          </span>
          {flipped ? (
            <span className="mt-4 block">
              <span className="block font-display text-2xl font-black text-blossom-700">{item.pinyin}</span>
              <span className="mt-1 block text-lg">{item.meaningVi}</span>
            </span>
          ) : (
            <span className="mt-4 block text-sm font-semibold text-ink-muted">Nhớ lại Pinyin và nghĩa, rồi bấm để kiểm tra</span>
          )}
        </span>
      </button>
      <div className="mt-3 flex justify-center">{flipped && <AudioButton text={item.hanzi} label={item.hanzi} />}</div>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Button variant="secondary" disabled={!flipped} onClick={() => grade(false)}>
          <Undo2 className="size-4" aria-hidden="true" />
          Quên
        </Button>
        <Button disabled={!flipped} onClick={() => grade(true)}>
          <Check className="size-4" aria-hidden="true" />
          Nhớ
        </Button>
      </div>
    </div>
  )
}
