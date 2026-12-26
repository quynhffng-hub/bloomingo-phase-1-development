import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, Clock, Layers, RotateCcw, Sparkles, Star, X } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { paths } from '@/app/navigation'
import { Logo } from '@/components/brand/Logo'
import { TieuAi } from '@/components/mascot/TieuAi'
import { Button, ButtonLink } from '@/components/ui/Button'
import { ProgressBar } from '@/components/ui/Progress'
import { curriculumStages } from '@/data/curriculum/stages'
import { findLesson, type Lesson } from '@/data/lessons/lessons'
import { NotFoundPage } from '@/features/not-found/NotFoundPage'
import { useLearnerData } from '@/hooks/useLearnerData'
import { usePageTitle } from '@/hooks/usePageTitle'
import { SpeechSupportNotice } from '@/features/practice/SpeechSettings'
import { LessonCardView } from './LessonCards'
import { FlashcardDeck } from '@/features/practice/FlashcardDeck'
import { PinyinToggle } from '@/features/pinyin-toggle/PinyinToggle'
import { lessonFlashcards } from '@/features/vocabulary/lessonFlashcards'
import { QuestionView } from './QuestionView'
import { buildScreens, orderedLessonIds, type Screen } from './lessonFlow'

function unitOf(lesson: Lesson) {
  for (const stage of curriculumStages) {
    const unit = stage.units.find((u) => u.id === lesson.unitId)
    if (unit) return { stage, unit }
  }
  return null
}

function LessonPlayer({ lesson, seed, onRestart }: { lesson: Lesson; seed: number; onRestart: () => void }) {
  const { completeLesson, progress } = useLearnerData()
  const navigate = useNavigate()
  const screens = useMemo(() => buildScreens(lesson, seed), [lesson, seed])
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, number>>({})
  // First attempt per question — scoring uses it, so retrying a mastery question never inflates the score.
  const [firstTry, setFirstTry] = useState<Record<string, number>>({})
  const [result, setResult] = useState<{ correct: number; total: number; xpGained: number; firstCompletion: boolean; saved: boolean } | null>(null)
  // After the last step: flashcards from this lesson's content (when it has any), then the result screen.
  const flashcards = useMemo(() => lessonFlashcards(lesson.id), [lesson.id])
  const [phase, setPhase] = useState<'steps' | 'flashcards' | 'result'>('steps')
  const [deckRun, setDeckRun] = useState(0)

  const screen = screens[index] ?? screens[0]!
  const questions = screens.filter((s): s is Extract<Screen, { kind: 'question' }> => s.kind === 'question').map((s) => s.question)
  const location = unitOf(lesson)
  const isLast = index === screens.length - 1
  const answered = screen.kind === 'question' ? answers[screen.question.id] : undefined
  const mustBeRight = screen.kind === 'question' && screen.question.retry === true
  const wrongRetry = mustBeRight && answered !== undefined && answered !== screen.question.answerIndex
  const canAdvance = screen.kind !== 'question' || (answered !== undefined && !wrongRetry)

  const finish = () => {
    const correct = questions.filter((q) => (firstTry[q.id] ?? answers[q.id]) === q.answerIndex).length
    const r = completeLesson(lesson.id, { correct, total: questions.length })
    setResult({ correct, total: questions.length, ...r })
    setPhase(flashcards.length > 0 ? 'flashcards' : 'result')
  }
  const next = () => (isLast ? finish() : setIndex((i) => i + 1))

  if (result && phase === 'flashcards') {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-blossom-700">Ôn tập cuối bài</p>
            <h1 className="text-2xl font-black">Flashcard: {lesson.title}</h1>
            <p className="mt-1 text-sm text-ink-muted">{flashcards.length} mục lấy từ nội dung bài vừa học. Lật thẻ, nghe phát âm và tự đánh giá.</p>
          </div>
        </div>
        <FlashcardDeck key={deckRun} cards={flashcards} onFinish={() => setPhase('result')} finishLabel="Xem kết quả bài học" />
      </div>
    )
  }

  if (result) {
    const nextId = orderedLessonIds.slice(orderedLessonIds.indexOf(lesson.id) + 1).find((id) => !progress.completedLessonIds.includes(id))
    const nextLesson = findLesson(nextId)
    const pct = result.total ? Math.round((result.correct / result.total) * 100) : 100
    return (
      <div className="flex flex-col items-center text-center">
        <TieuAi mood={pct >= 60 ? 'cheer' : 'happy'} className="size-36" />
        <h1 className="mt-4 text-3xl font-black">Hoàn thành bài học!</h1>
        <p className="mt-2 text-ink-muted">{lesson.title}</p>
        <dl className="mt-6 grid w-full max-w-md grid-cols-2 gap-3">
          <div className="rounded-2xl bg-mint-100 p-4">
            <dt className="text-xs font-semibold text-ink-muted">Trả lời đúng</dt>
            <dd className="font-display text-2xl font-black">
              {result.correct}/{result.total}
            </dd>
          </div>
          <div className="rounded-2xl bg-butter-100 p-4">
            <dt className="text-xs font-semibold text-ink-muted">XP nhận được</dt>
            <dd className="font-display text-2xl font-black">+{result.xpGained}</dd>
          </div>
        </dl>
        <p className="mt-3 max-w-md text-sm text-ink-muted">
          {result.firstCompletion ? 'Đã ghi nhận bài học vào tiến độ của bạn.' : 'Bạn đã học lại bài này — điểm cao nhất được cập nhật; XP chỉ cộng ở lần hoàn thành đầu tiên.'}
          {!result.saved && ' Lưu ý: trình duyệt không cho phép lưu dữ liệu, tiến độ chỉ giữ đến khi tải lại trang.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {nextLesson && (
            <Button onClick={() => navigate(paths.lesson(nextLesson.id))}>
              Bài tiếp theo
              <ArrowRight className="size-4" aria-hidden="true" />
            </Button>
          )}
          {flashcards.length > 0 && (
            <Button
              variant="secondary"
              onClick={() => {
                setDeckRun((n) => n + 1)
                setPhase('flashcards')
              }}
            >
              <Layers className="size-4" aria-hidden="true" />
              Học lại flashcard
            </Button>
          )}
          <Button variant="secondary" onClick={onRestart}>
            <RotateCcw className="size-4" aria-hidden="true" />
            Học lại
          </Button>
          <ButtonLink to={location ? paths.roadmapUnit(location.unit.id) : paths.roadmap} variant="ghost">
            Về lộ trình
          </ButtonLink>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="mb-5">
        <div className="mb-2 flex items-center justify-between text-xs font-semibold text-ink-muted">
          <span>
            Bước {index + 1}/{screens.length}
          </span>
          <span className="flex items-center gap-3">
            {questions.length} câu hỏi
            <PinyinToggle className="py-1 text-xs" />
          </span>
        </div>
        <ProgressBar value={(index / Math.max(1, screens.length - 1)) * 100} label="Tiến trình bài học" barClassName="bg-gradient-to-r from-blossom-400 to-lilac-300" />
      </div>

      <div key={index} className="flex-1 animate-fade-up">
        {screen.kind === 'intro' && (
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <TieuAi className="size-32 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-blossom-700">
                {location ? `${location.stage.label} · Bài ${location.unit.order}: ${location.unit.title}` : ''}
              </p>
              <h1 className="mt-1 text-3xl font-black">{lesson.title}</h1>
              <p className="mt-3 text-lg text-ink">
                <span className="font-semibold">Mục tiêu: </span>
                {lesson.objectiveVi}
              </p>
              <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-ink-muted">
                <Clock className="size-4" aria-hidden="true" />
                Khoảng {lesson.estimatedMinutes} phút
              </p>
              <SpeechSupportNotice className="mt-3" />
            </div>
          </div>
        )}
        {screen.kind === 'card' && <LessonCardView card={screen.card} />}
        {screen.kind === 'question' && (
          <QuestionView
            key={`${screen.question.id}-${answered === undefined ? 'open' : 'done'}`}
            question={screen.question}
            answered={answered}
            label={mustBeRight ? 'Luyện chữ vừa học' : undefined}
            onAnswer={(i) => {
              setAnswers((a) => ({ ...a, [screen.question.id]: i }))
              setFirstTry((f) => (screen.question.id in f ? f : { ...f, [screen.question.id]: i }))
            }}
          />
        )}
      </div>

      <nav aria-label="Điều hướng bài học" className="mt-6 flex items-center gap-3 border-t border-line pt-5">
        {index > 0 && screens[index - 1]?.kind !== 'question' && screen.kind !== 'question' && (
          <Button variant="ghost" onClick={() => setIndex((i) => i - 1)}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Quay lại
          </Button>
        )}
        {wrongRetry && (
          <>
            <p role="status" className="text-sm text-ink-muted">
              Chọn đúng để học tiếp.
            </p>
            <Button
              variant="secondary"
              onClick={() =>
                setAnswers((a) => {
                  const rest = { ...a }
                  delete rest[screen.question.id]
                  return rest
                })
              }
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Thử lại
            </Button>
          </>
        )}
        <Button size="lg" className="ml-auto" disabled={!canAdvance} onClick={next}>
          {screen.kind === 'intro' ? 'Bắt đầu' : isLast ? (
            <>
              <Sparkles className="size-4" aria-hidden="true" />
              Hoàn thành
            </>
          ) : (
            'Tiếp tục'
          )}
          {!isLast && <ArrowRight className="size-4" aria-hidden="true" />}
        </Button>
      </nav>
    </div>
  )
}

/** Keyed by lesson id so moving to another lesson always starts a fresh run. */
export function LessonRoute() {
  const { lessonId } = useParams()
  return <LessonPage key={lessonId} lessonId={lessonId} />
}

function LessonPage({ lessonId }: { lessonId: string | undefined }) {
  const lesson = findLesson(lessonId)
  const { progress } = useLearnerData()
  const [seed, setSeed] = useState(() => Date.now())
  usePageTitle(lesson ? lesson.title : 'Không tìm thấy')

  if (!lesson) {
    return (
      <div className="p-6">
        <NotFoundPage message="Không tìm thấy bài học này." backTo={paths.learn} backLabel="Về mục Học tập" />
      </div>
    )
  }
  const done = progress.completedLessonIds.includes(lesson.id)
  const location = unitOf(lesson)

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center justify-between gap-4 px-4 py-4 sm:px-8">
        <Link to={paths.home} className="rounded-xl" aria-label="Bloomingo — về Trang chủ">
          <Logo size="sm" />
        </Link>
        <div className="flex items-center gap-3">
          {done && (
            <span className="hidden items-center gap-1 rounded-full bg-mint-100 px-3 py-1 text-xs font-semibold text-mint-700 sm:inline-flex">
              <Star className="size-3.5" aria-hidden="true" />
              Đã hoàn thành
            </span>
          )}
          <Link
            to={location ? paths.roadmapUnit(location.unit.id) : paths.roadmap}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold text-ink-muted hover:bg-cream-200 hover:text-ink"
          >
            <X className="size-4" aria-hidden="true" />
            Thoát
          </Link>
        </div>
      </header>
      <main className="flex flex-1 justify-center px-4 pb-8 sm:px-8">
        <div className="flex w-full max-w-3xl flex-col rounded-3xl bg-surface p-5 shadow-lift ring-1 ring-line/70 sm:p-8">
          <LessonPlayer key={seed} lesson={lesson} seed={seed} onRestart={() => setSeed(Date.now())} />
        </div>
      </main>
    </div>
  )
}
