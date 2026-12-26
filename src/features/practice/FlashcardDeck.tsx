import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, RotateCcw, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ProgressBar } from '@/components/ui/Progress'
import type { LessonFlashcard } from '@/features/vocabulary/lessonFlashcards'
import { Py } from '@/features/pinyin-toggle/PinyinToggle'
import { useLearnerData } from '@/hooks/useLearnerData'
import { cn } from '@/utils/cn'
import { AudioButton } from './AudioButton'

/**
 * Flashcard review with free navigation (previous/next), flip, audio and "Đã nhớ" / "Cần ôn lại" marks.
 * Each mark is saved immediately: "Cần ôn lại" items go to the learner's review-later list.
 */
export function FlashcardDeck({ cards, onFinish, finishLabel = 'Kết thúc ôn tập' }: { cards: LessonFlashcard[]; onFinish: () => void; finishLabel?: string }) {
  const { markFlashcard } = useLearnerData()
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [marks, setMarks] = useState<Record<string, boolean>>({})
  const card = cards[index]
  const marked = Object.keys(marks).length
  const known = Object.values(marks).filter(Boolean).length
  const go = (i: number) => {
    setIndex(i)
    setFlipped(false)
  }
  const mark = (ok: boolean) => {
    if (!card) return
    markFlashcard(card.id, ok)
    setMarks((m) => ({ ...m, [card.id]: ok }))
    if (index < cards.length - 1) go(index + 1)
  }
  if (!card) return null
  const done = marked === cards.length

  return (
    <section aria-label="Ôn tập flashcard" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-ink-muted">
        <span>
          Thẻ {index + 1}/{cards.length}
        </span>
        <span aria-live="polite">
          Đã ôn {marked}/{cards.length} thẻ · Đã nhớ {known} · Cần ôn lại {marked - known}
        </span>
      </div>
      <ProgressBar value={(marked / cards.length) * 100} label="Tiến độ ôn tập flashcard" />

      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={flipped ? `Úp thẻ ${card.hanzi}` : `Lật thẻ ${card.hanzi} để xem Pinyin, nghĩa và ví dụ`}
        className={cn(
          'grid min-h-64 w-full place-items-center rounded-3xl p-6 text-center ring-1 transition',
          flipped ? 'bg-mint-100 ring-mint-200' : 'bg-gradient-to-br from-blossom-100 to-lilac-100 ring-blossom-200 hover:shadow-soft',
          marks[card.id] === false && 'ring-2 ring-butter-200',
        )}
      >
        <span>
          <span lang="zh-CN" className="block font-hanzi text-6xl text-ink sm:text-7xl">
            {card.hanzi}
          </span>
          {flipped ? (
            <span className="mt-4 block animate-fade-up">
              <span className="block font-display text-2xl font-black text-blossom-700">{card.pinyin}</span>
              <span className="mt-1 block text-lg text-ink">{card.meaningVi}</span>
              {card.example ? (
                <span className="mt-3 block rounded-2xl bg-surface/80 px-4 py-2 text-left">
                  <span className="block text-xs font-semibold text-ink-muted">Ví dụ</span>
                  <span lang="zh-CN" className="block font-hanzi text-xl text-ink">
                    {card.example.zh}
                  </span>
                  <Py className="text-sm">{card.example.pinyin}</Py>
                  <span className="block text-sm text-ink-muted">{card.example.vi}</span>
                </span>
              ) : (
                <span className="mt-3 block text-xs text-ink-muted">Bài học chưa có câu ví dụ cho mục này.</span>
              )}
            </span>
          ) : (
            <span className="mt-4 block text-sm font-semibold text-ink-muted">Bấm để lật thẻ</span>
          )}
        </span>
      </button>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <AudioButton text={card.hanzi} label={card.hanzi} />
        {flipped && card.example && <AudioButton text={card.example.zh} label={`ví dụ ${card.example.zh}`} />}
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="secondary" disabled={!flipped} onClick={() => mark(false)}>
          <Undo2 className="size-4" aria-hidden="true" />
          Cần ôn lại
        </Button>
        <Button disabled={!flipped} onClick={() => mark(true)}>
          <Check className="size-4" aria-hidden="true" />
          Đã nhớ
        </Button>
      </div>
      {!flipped && <p className="text-center text-xs text-ink-muted">Lật thẻ để xem đáp án rồi tự đánh giá.</p>}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
        <Button variant="ghost" disabled={index === 0} onClick={() => go(index - 1)}>
          <ArrowLeft className="size-4" aria-hidden="true" />
          Thẻ trước
        </Button>
        <Button variant="ghost" disabled={index === cards.length - 1} onClick={() => go(index + 1)}>
          Thẻ tiếp theo
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      </div>

      {done && (
        <div role="status" className="rounded-2xl bg-cream p-4 text-center ring-1 ring-line">
          <p className="font-display text-xl font-black">
            Đã nhớ {known}/{cards.length} thẻ
          </p>
          {known < cards.length && (
            <p className="mt-1 text-sm text-ink-muted">
              Cần ôn lại:{' '}
              <span lang="zh-CN" className="font-hanzi">
                {cards.filter((c) => marks[c.id] === false).map((c) => c.hanzi).join('、')}
              </span>{' '}
              — đã lưu vào “Từ cần ôn lại” trong mục Từ vựng.
            </p>
          )}
          <Button
            variant="secondary"
            className="mt-3"
            onClick={() => {
              setMarks({})
              go(0)
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Học lại bộ thẻ
          </Button>
        </div>
      )}
      <div className="flex justify-end">
        <Button variant={done ? 'primary' : 'ghost'} onClick={onFinish}>
          {done ? finishLabel : `${finishLabel} (bỏ qua phần còn lại)`}
        </Button>
      </div>
    </section>
  )
}
