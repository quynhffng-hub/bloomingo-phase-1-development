import { useState, type ReactNode } from 'react'
import { ArrowLeft, RotateCcw, Timer } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths } from '@/app/navigation'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { ProgressBar } from '@/components/ui/Progress'
import type { Question } from '@/features/lessons/quiz'
import { QuestionView } from '@/features/lessons/QuestionView'
import { SpeechSupportNotice } from '@/features/practice/SpeechSettings'
import { useLearnerData } from '@/hooks/useLearnerData'
import { usePageTitle } from '@/hooks/usePageTitle'
import { playable } from '@/features/practice/playable'
import { PinyinToggle } from '@/features/pinyin-toggle/PinyinToggle'
import { useSpeechVoices } from '@/services/audio/speech'
import { GAMES_MODULE_ID, nowMs } from './gameUtils'


export function GameShell({ title, description, children, speech = false }: { title: string; description: string; children: ReactNode; speech?: boolean }) {
  usePageTitle(title)
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to={paths.games} className="inline-flex w-fit items-center gap-1.5 rounded-full px-1 text-sm font-semibold text-ink-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Trò chơi
        </Link>
        <PinyinToggle />
      </div>
      <PageHeader eyebrow="Trò chơi" title={title} description={description} />
      {speech && <SpeechSupportNotice />}
      {children}
    </div>
  )
}

export function GameResult({
  correct,
  total,
  seconds,
  extra,
  onReplay,
  onMenu,
}: {
  correct: number
  total: number
  seconds?: number
  extra?: ReactNode
  onReplay: () => void
  onMenu?: () => void
}) {
  return (
    <Card className="flex flex-col items-center gap-3 text-center">
      <p className="font-display text-2xl font-black">
        Đúng {correct}/{total}
      </p>
      {seconds !== undefined && (
        <p className="flex items-center gap-1.5 text-ink-muted">
          <Timer className="size-4" aria-hidden="true" />
          {seconds} giây
        </p>
      )}
      {extra}
      <p className="text-xs text-ink-muted">Kết quả được lưu vào phần luyện tập (không cộng XP).</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={onReplay}>
          <RotateCcw className="size-4" aria-hidden="true" />
          Chơi lại
        </Button>
        {onMenu && (
          <Button variant="secondary" onClick={onMenu}>
            Đổi chế độ
          </Button>
        )}
      </div>
    </Card>
  )
}

/**
 * Multiple-choice game loop on top of the shared QuestionView: one question at a time, feedback after
 * each answer, a result screen, and one practice record per finished run.
 */
export function ChoiceRun({
  questions: rawQuestions,
  label,
  beforeQuestion,
  status,
  onReplay,
  onMenu,
  timed = false,
  resultExtra,
}: {
  questions: Question[]
  label: string
  /** Rendered above each question (e.g. a listen button). */
  beforeQuestion?: (q: Question, answered: boolean) => ReactNode
  /** Rendered in the header (e.g. the garden). */
  status?: (answers: boolean[]) => ReactNode
  onReplay: () => void
  onMenu?: () => void
  timed?: boolean
  resultExtra?: (correct: number) => ReactNode
}) {
  const { recordPractice } = useLearnerData()
  useSpeechVoices()
  // Listening questions are dropped when the device cannot read Chinese aloud.
  const [questions] = useState(() => playable(rawQuestions))
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [startedAt] = useState(nowMs)
  const [seconds, setSeconds] = useState<number | undefined>(undefined)
  const [done, setDone] = useState(false)
  const results = questions.slice(0, index + (done ? 1 : 0)).map((q) => answers[q.id] === q.answerIndex)
  const q = questions[index]

  if (questions.length === 0) return <Card>Chưa đủ dữ liệu để tạo lượt chơi.</Card>
  if (done || !q) {
    const correct = questions.filter((x) => answers[x.id] === x.answerIndex).length
    return <GameResult correct={correct} total={questions.length} seconds={timed ? seconds : undefined} extra={resultExtra?.(correct)} onReplay={onReplay} onMenu={onMenu} />
  }
  const answered = answers[q.id]
  const isLast = index === questions.length - 1
  return (
    <Card>
      <div className="mb-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-ink-muted">
          <span>
            Câu {index + 1}/{questions.length}
          </span>
          {status?.(results.concat(answered !== undefined ? [answered === q.answerIndex] : []))}
        </div>
        <ProgressBar value={(index / questions.length) * 100} label={`Tiến trình ${label}`} />
      </div>
      {beforeQuestion?.(q, answered !== undefined)}
      <QuestionView key={q.id} question={q} answered={answered} onAnswer={(i) => setAnswers((a) => ({ ...a, [q.id]: i }))} label={label} />
      <div className="mt-5 flex justify-end">
        <Button
          disabled={answered === undefined}
          onClick={() => {
            if (!isLast) return setIndex((i) => i + 1)
            const correct = questions.filter((x) => (x.id === q.id ? answered : answers[x.id]) === x.answerIndex).length
            setSeconds(Math.max(1, Math.round((nowMs() - startedAt) / 1000)))
            recordPractice(GAMES_MODULE_ID, { correct, total: questions.length })
            setDone(true)
          }}
        >
          {isLast ? 'Xem kết quả' : 'Tiếp tục'}
        </Button>
      </div>
    </Card>
  )
}
