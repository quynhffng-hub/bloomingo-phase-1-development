import { useMemo, useState } from 'react'
import { ArrowLeft, Check, RotateCcw, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ProgressBar } from '@/components/ui/Progress'
import { createRng, shuffle } from '@/features/lessons/quiz'
import { useLearnerData } from '@/hooks/useLearnerData'
import { cn } from '@/utils/cn'
import { AudioButton } from './AudioButton'

export interface FlashItem {
  id: string
  front: string
  pinyin: string
  meaningVi: string
  note?: string
  audioSrc?: string | null
  /** Chinese text whose generated TTS file (if any) is played. */
  audioText?: string
}

/**
 * Flip cards: Chinese on the front, Pinyin + Vietnamese on the back. Self-graded; records a practice session.
 * With `learnedId`, cards marked "Đã nhớ" are added to the shared learned-words list.
 */
export function Flashcards({
  moduleId,
  items,
  onExit,
  learnedId,
}: {
  moduleId: string
  items: FlashItem[]
  onExit: () => void
  learnedId?: (item: FlashItem) => string
}) {
  const { recordPractice } = useLearnerData()
  const [seed, setSeed] = useState(() => Date.now())
  const deck = useMemo(() => shuffle(items, createRng(seed)), [items, seed])
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [known, setKnown] = useState<Record<string, boolean>>({})
  const card = deck[index]
  const knownCount = Object.values(known).filter(Boolean).length

  const grade = (ok: boolean) => {
    if (!card) return
    const next = { ...known, [card.id]: ok }
    setKnown(next)
    setFlipped(false)
    if (index === deck.length - 1) {
      const learned = learnedId ? deck.filter((c) => next[c.id]).map(learnedId) : []
      recordPractice(moduleId, { correct: Object.values(next).filter(Boolean).length, total: deck.length }, learned)
    }
    setIndex((i) => i + 1)
  }

  if (!card) {
    const missed = deck.filter((c) => !known[c.id])
    return (
      <div className="text-center">
        <p className="font-display text-2xl font-black">
          Đã nhớ {knownCount}/{deck.length} thẻ
        </p>
        {missed.length > 0 && (
          <p className="mt-2 text-sm text-ink-muted">
            Cần ôn lại:{' '}
            <span lang="zh-CN" className="font-hanzi">
              {missed.map((c) => c.front).join('、')}
            </span>
          </p>
        )}
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Button
            onClick={() => {
              setSeed(Date.now())
              setIndex(0)
              setKnown({})
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Học lại bộ thẻ
          </Button>
          <Button variant="secondary" onClick={onExit}>
            Chọn bộ thẻ khác
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <button type="button" onClick={onExit} className="inline-flex items-center gap-1 text-sm font-semibold text-ink-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Thoát
        </button>
        <span className="ml-auto text-xs font-semibold text-ink-muted">
          Thẻ {index + 1}/{deck.length}
        </span>
      </div>
      <ProgressBar value={(index / deck.length) * 100} label="Tiến trình flashcard" className="mb-5" />
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        aria-label={flipped ? 'Úp thẻ' : 'Lật thẻ để xem Pinyin và nghĩa'}
        className={cn(
          'grid min-h-64 w-full place-items-center rounded-3xl p-6 text-center ring-1 transition',
          flipped ? 'bg-mint-100 ring-mint-200' : 'bg-gradient-to-br from-blossom-100 to-lilac-100 ring-blossom-200 hover:shadow-soft',
        )}
      >
        <span>
          <span lang="zh-CN" className="block font-hanzi text-6xl text-ink sm:text-7xl">
            {card.front}
          </span>
          {flipped ? (
            <span className="mt-4 block animate-fade-up">
              <span className="block font-display text-2xl font-black text-blossom-700">{card.pinyin}</span>
              <span className="mt-1 block text-lg text-ink">{card.meaningVi}</span>
              {card.note && <span className="mt-1 block text-xs text-ink-muted">{card.note}</span>}
            </span>
          ) : (
            <span className="mt-4 block text-sm font-semibold text-ink-muted">Bấm để lật thẻ</span>
          )}
        </span>
      </button>
      <div className="mt-3 flex justify-center">
        <AudioButton src={card.audioSrc} text={card.audioText ?? card.front} label={card.front} />
      </div>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Button variant="secondary" disabled={!flipped} onClick={() => grade(false)}>
          <Undo2 className="size-4" aria-hidden="true" />
          Chưa nhớ
        </Button>
        <Button disabled={!flipped} onClick={() => grade(true)}>
          <Check className="size-4" aria-hidden="true" />
          Đã nhớ
        </Button>
      </div>
    </div>
  )
}
