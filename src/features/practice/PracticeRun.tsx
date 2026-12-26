import { useMemo, useState } from 'react'
import { ArrowLeft, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ProgressBar } from '@/components/ui/Progress'
import { QuestionView } from '@/features/lessons/QuestionView'
import { createRng, type Question, type Rng } from '@/features/lessons/quiz'
import { useLearnerData } from '@/hooks/useLearnerData'
import { useSpeechVoices } from '@/services/audio/speech'
import { playable } from './playable'

/** A practice quiz built with the shared QuestionView. Finishing records a practice session (no XP). */
export function PracticeRun({ moduleId, build, onExit }: { moduleId: string; build: (rng: Rng) => Question[]; onExit: () => void }) {
  const { recordPractice } = useLearnerData()
  const [seed, setSeed] = useState(() => Date.now())
  const { status } = useSpeechVoices()
  // Listening questions are dropped when the device cannot read Chinese aloud.
  const questions = useMemo(() => playable(build(createRng(seed))), [build, seed, status]) // eslint-disable-line react-hooks/exhaustive-deps -- re-filter when voices load
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const q = questions[index]
  const correct = questions.filter((x) => answers[x.id] === x.answerIndex).length

  if (!q) {
    return (
      <div className="text-center">
        <p className="font-display text-2xl font-black">
          Kết quả: {correct}/{questions.length}
        </p>
        <p className="mt-1 text-sm text-ink-muted">Lượt luyện tập đã được ghi vào tiến độ (không cộng XP).</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Button
            onClick={() => {
              setSeed(Date.now())
              setIndex(0)
              setAnswers({})
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Luyện lại
          </Button>
          <Button variant="secondary" onClick={onExit}>
            Chọn bài luyện khác
          </Button>
        </div>
      </div>
    )
  }

  const last = index === questions.length - 1
  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <button type="button" onClick={onExit} className="inline-flex items-center gap-1 text-sm font-semibold text-ink-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Thoát
        </button>
        <span className="ml-auto text-xs font-semibold text-ink-muted">
          Câu {index + 1}/{questions.length}
        </span>
      </div>
      <ProgressBar value={(index / questions.length) * 100} label="Tiến trình luyện tập" className="mb-5" />
      <QuestionView key={q.id} question={q} answered={answers[q.id]} onAnswer={(i) => setAnswers((a) => ({ ...a, [q.id]: i }))} />
      <div className="mt-5 flex justify-end">
        <Button
          disabled={answers[q.id] === undefined}
          onClick={() => {
            if (last) recordPractice(moduleId, { correct, total: questions.length })
            setIndex((i) => i + 1)
          }}
        >
          {last ? 'Xem kết quả' : 'Tiếp tục'}
        </Button>
      </div>
    </div>
  )
}

export interface PracticeOption {
  id: string
  title: string
  body: string
  build: (rng: Rng) => Question[]
  /** Listening mode: disabled (with a note) when the device has no Chinese voice. */
  needsAudio?: boolean
}

/** Menu of practice modes → PracticeRun. */
export function PracticeMenu({ moduleId, options, icon: Icon }: { moduleId: string; options: PracticeOption[]; icon: typeof ArrowLeft }) {
  const [active, setActive] = useState<PracticeOption | null>(null)
  const { status } = useSpeechVoices()
  if (active) return <PracticeRun moduleId={moduleId} build={active.build} onExit={() => setActive(null)} />
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          disabled={o.needsAudio && status !== 'ready'}
          onClick={() => setActive(o)}
          className="flex h-full items-start gap-4 rounded-3xl bg-surface p-5 text-left shadow-soft ring-1 ring-line/70 transition hover:-translate-y-0.5 hover:shadow-lift disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
        >
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-blossom-200 text-blossom-700">
            <Icon className="size-6" aria-hidden="true" />
          </span>
          <span>
            <span className="block font-display text-lg font-extrabold">{o.title}</span>
            <span className="mt-1 block text-sm text-ink-muted">{o.body}</span>
            {o.needsAudio && status !== 'ready' && <span className="mt-1 block text-xs text-ink-muted">Cần giọng đọc tiếng Trung trên thiết bị.</span>}
          </span>
        </button>
      ))}
    </div>
  )
}
