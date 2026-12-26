import { useMemo, useState } from 'react'
import { ArrowRight, CircleCheck, CircleDot, ClipboardCheck } from 'lucide-react'
import { paths } from '@/app/navigation'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { ProgressBar } from '@/components/ui/Progress'
import { findLesson } from '@/data/lessons/lessons'
import { createRng } from '@/features/lessons/quiz'
import { QuestionView } from '@/features/lessons/QuestionView'
import { useLearnerData } from '@/hooks/useLearnerData'
import { usePageTitle } from '@/hooks/usePageTitle'
import type { PlacementResult } from '@/services/progress/progress'
import { buildPlacement, passed, PLACEMENT_SECTIONS, scorePlacement } from './placement'

function ResultView({ result, onRetake }: { result: PlacementResult; onRetake: () => void }) {
  const lesson = findLesson(result.recommendedLessonId ?? undefined)
  return (
    <Card className="flex flex-col gap-4">
      <h2 className="text-2xl font-extrabold">Kết quả xếp lớp</h2>
      <ul className="grid gap-2 sm:grid-cols-2">
        {PLACEMENT_SECTIONS.map((s) => {
          const sc = result.scores[s.id]
          if (!sc) return null
          const ok = passed(sc)
          return (
            <li key={s.id} className="flex items-center gap-2 rounded-2xl bg-cream px-4 py-3 ring-1 ring-line">
              {ok ? <CircleCheck className="size-5 text-mint-700" aria-hidden="true" /> : <CircleDot className="size-5 text-blossom-600" aria-hidden="true" />}
              <span className="font-semibold">{s.title}</span>
              <span className="ml-auto text-sm text-ink-muted">
                {sc.correct}/{sc.total} · {ok ? 'Đạt' : 'Nên học'}
              </span>
            </li>
          )
        })}
      </ul>
      {lesson ? (
        <p>
          Gợi ý bắt đầu từ: <span className="font-semibold">{lesson.title}</span>
        </p>
      ) : (
        <p>Bạn đạt cả 4 phần nền tảng. Có thể ôn bất kỳ bài nào; Chặng 1 sẽ mở khi có nội dung từ tài liệu nguồn.</p>
      )}
      <p className="text-xs text-ink-muted">Bài kiểm tra chỉ gợi ý điểm bắt đầu — không tự đánh dấu hoàn thành bài học và không cộng XP.</p>
      <div className="flex flex-wrap gap-3">
        {lesson && (
          <ButtonLink to={paths.lesson(lesson.id)}>
            Bắt đầu bài gợi ý
            <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
        )}
        <ButtonLink to={paths.roadmap} variant="secondary">
          Xem lộ trình
        </ButtonLink>
        <Button variant="ghost" onClick={onRetake}>
          Làm lại bài kiểm tra
        </Button>
      </div>
    </Card>
  )
}

export function PlacementPage() {
  usePageTitle('Kiểm tra xếp lớp')
  const { progress, savePlacement } = useLearnerData()
  const [seed, setSeed] = useState<number | null>(null)
  const questions = useMemo(() => (seed === null ? [] : buildPlacement(createRng(seed))), [seed])
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  const [result, setResult] = useState<PlacementResult | null>(null)

  const start = () => {
    setSeed(Date.now())
    setIndex(0)
    setAnswers({})
    setResult(null)
  }
  const shown = result ?? (seed === null ? progress.placement : null)
  const current = questions[index]

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Học tập"
        title="Kiểm tra xếp lớp"
        description="24 câu về Pinyin, thanh điệu, số đếm và chữ Hán — lấy từ chính nội dung bài học — để gợi ý bạn nên bắt đầu từ đâu."
      />
      {shown ? (
        <ResultView result={shown} onRetake={start} />
      ) : !current ? (
        <Card className="flex flex-col items-start gap-3">
          <ClipboardCheck className="size-8 text-blossom-600" aria-hidden="true" />
          <p>Mỗi phần 6 câu; đúng từ 5 câu trở lên được tính là đạt. Bạn có thể bỏ qua và học từ bài đầu tiên bất kỳ lúc nào.</p>
          <Button onClick={start}>Bắt đầu kiểm tra</Button>
        </Card>
      ) : (
        <Card>
          <div className="mb-4">
            <p className="mb-2 flex justify-between text-xs font-semibold text-ink-muted">
              <span>{PLACEMENT_SECTIONS.find((s) => s.id === current.section)?.title}</span>
              <span>
                Câu {index + 1}/{questions.length}
              </span>
            </p>
            <ProgressBar value={(index / questions.length) * 100} label="Tiến trình kiểm tra" />
          </div>
          <QuestionView
            key={current.question.id}
            question={current.question}
            answered={answers[current.question.id]}
            onAnswer={(i) => setAnswers((a) => ({ ...a, [current.question.id]: i }))}
            label="Kiểm tra xếp lớp"
          />
          <div className="mt-5 flex justify-end">
            <Button
              disabled={answers[current.question.id] === undefined}
              onClick={() => {
                if (index < questions.length - 1) return setIndex((i) => i + 1)
                const r = scorePlacement(questions, answers)
                savePlacement(r)
                setResult(r)
              }}
            >
              {index < questions.length - 1 ? 'Tiếp tục' : 'Xem kết quả'}
            </Button>
          </div>
        </Card>
      )}
    </div>
  )
}
