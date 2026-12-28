import { useMemo, useState } from 'react'
import { ArrowRight, BookOpenCheck, Check, Eye, EyeOff, Headphones, PenLine, RotateCcw } from 'lucide-react'
import { paths } from '@/app/navigation'
import { useLearnerData } from '@/hooks/useLearnerData'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import type { TextbookBook } from '@/data/content/hsk1Textbook'
import { buildQuiz } from '@/features/lessons/quiz'
import { PinyinToggle, Py } from '@/features/pinyin-toggle/PinyinToggle'
import { AudioButton } from '@/features/practice/AudioButton'
import { PracticeMenu, type PracticeOption } from '@/features/practice/PracticeRun'
import { SpeechSupportNotice } from '@/features/practice/SpeechSettings'
import { canSpeak, useSpeechVoices } from '@/services/audio/speech'
import { cn } from '@/utils/cn'
import { scoreDictation, scoreHan, scoreLabel } from '@/utils/textMatch'
import { bookRecordings, dictationLines, lineOrderQuestions, pickQuestions, wordListenQuestions, wordMeaningListenQuestions } from './listening'
import { BookLessonPicker, SkillPage } from './SkillPage'
import { roadmapLessonId } from './textbookSkills'
import { useBookLesson } from './useBookLesson'

export const LISTENING_MODULE_ID = 'listening'

type Mode = 'quiz' | 'dictation' | 'book'

/** Nghe: listening exercises from the textbook words and dialogues, all scored automatically. */
export function ListeningStudioPage() {
  const { book, lesson, set } = useBookLesson()
  const recordings = bookRecordings(book, lesson)
  const [mode, setMode] = useState<Mode>('quiz')
  const options = useMemo<PracticeOption[]>(
    () => [
      { id: 'word', title: 'Nghe chọn từ', body: 'Nghe một từ mới của bài, chọn chữ Hán đúng (8 câu).', needsAudio: true, build: (rng) => pickQuestions(wordListenQuestions(book, lesson, rng), 8, rng) },
      { id: 'meaning', title: 'Nghe chọn nghĩa', body: 'Nghe một từ mới, chọn nghĩa tiếng Việt (8 câu).', needsAudio: true, build: (rng) => pickQuestions(wordMeaningListenQuestions(book, lesson, rng), 8, rng) },
      { id: 'sentence', title: 'Nghe chọn câu', body: 'Nghe một câu trong bài khóa, chọn câu bạn nghe được (8 câu).', needsAudio: true, build: (rng) => buildQuiz({ type: 'quiz', generator: 'dialogue-listen', count: 8, lesson, book }, rng) },
      { id: 'order', title: 'Nghe xếp thứ tự', body: 'Nghe 3–4 câu liền nhau của bài khóa, xếp lại đúng thứ tự (tối đa 5 đoạn).', needsAudio: true, build: (rng) => pickQuestions(lineOrderQuestions(book, lesson), 5, rng) },
    ],
    [book, lesson],
  )
  const modes: Array<{ id: Mode; label: string; show: boolean }> = [
    { id: 'quiz', label: 'Trắc nghiệm nghe', show: true },
    { id: 'dictation', label: 'Nghe viết lại', show: true },
    { id: 'book', label: 'File nghe của sách', show: recordings.length > 0 },
  ]
  const current = mode === 'book' && recordings.length === 0 ? 'quiz' : mode

  return (
    <SkillPage
      title="Nghe"
      description="Luyện nghe từ mới và bài khóa của Giáo trình chuẩn HSK 1–3 và HSK 4 (Tập 1). Mọi bài đều tự chấm điểm. Giọng đọc là giọng tiếng Trung của thiết bị; HSK 4 có thêm file nghe của sách."
    >
      <SpeechSupportNotice />
      <Card className="flex flex-col gap-4">
        <BookLessonPicker book={book} lesson={lesson} onChange={(b, l) => set(b, l)} />
        <div role="group" aria-label="Chọn dạng bài nghe" className="flex flex-wrap gap-2">
          {modes
            .filter((m) => m.show)
            .map((m) => (
              <button
                key={m.id}
                type="button"
                aria-pressed={current === m.id}
                onClick={() => setMode(m.id)}
                className={cn(
                  'rounded-full px-4 py-2 text-sm font-semibold ring-1 transition focus-visible:ring-2 focus-visible:ring-blossom-400 focus-visible:outline-none',
                  current === m.id ? 'bg-blossom-600 text-white ring-blossom-600' : 'bg-surface text-ink ring-line hover:bg-blossom-50',
                )}
              >
                {m.label}
              </button>
            ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <PinyinToggle />
          <ButtonLink size="sm" variant="ghost" to={paths.lesson(roadmapLessonId(book, lesson, 'dialogue'))}>
            <BookOpenCheck className="size-4" aria-hidden="true" />
            Mở bài học trên lộ trình
          </ButtonLink>
        </div>
      </Card>

      {current === 'quiz' && (
        <Card>
          <PracticeMenu key={`${book}-${lesson}`} moduleId={LISTENING_MODULE_ID} options={options} icon={Headphones} />
        </Card>
      )}
      {current === 'dictation' && <Dictation key={`${book}-${lesson}`} book={book} lesson={lesson} />}
      {current === 'book' && <BookRecordings key={`${book}-${lesson}`} book={book} lesson={lesson} />}
    </SkillPage>
  )
}

/** Hear a sentence, type it (Chinese characters or Pinyin without tones), get a score. */
function Dictation({ book, lesson }: { book: TextbookBook; lesson: number }) {
  const lines = useMemo(() => dictationLines(book, lesson), [book, lesson])
  const { recordPractice } = useLearnerData()
  useSpeechVoices() // re-render when voices load
  const [index, setIndex] = useState(0)
  const [input, setInput] = useState('')
  const [scores, setScores] = useState<number[]>([])
  const [checked, setChecked] = useState<ReturnType<typeof scoreDictation> | null>(null)
  const line = lines[index]

  if (lines.length === 0)
    return (
      <Card>
        <p className="text-ink-muted">Bài này chưa có bài khóa.</p>
      </Card>
    )
  if (!line) {
    const avg = Math.round(scores.reduce((a, b) => a + b, 0) / Math.max(1, scores.length))
    return (
      <Card className="flex flex-col items-start gap-3" aria-live="polite">
        <p className="text-sm font-semibold text-blossom-700">Hoàn thành nghe viết</p>
        <p>
          <span className="font-display text-4xl font-extrabold">{avg}</span>
          <span className="text-ink-muted"> /100 · {scoreLabel(avg)}</span>
        </p>
        <p className="text-sm text-ink-muted">
          {scores.filter((s) => s >= 70).length}/{scores.length} câu đạt từ 70 điểm.
        </p>
        <Button
          variant="secondary"
          onClick={() => {
            setIndex(0)
            setScores([])
            setChecked(null)
            setInput('')
          }}
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Làm lại
        </Button>
      </Card>
    )
  }

  const check = () => {
    const r = scoreDictation(line.zh, line.pinyin, input)
    if (r.mode === 'empty') return
    setChecked(r)
    setScores((s) => [...s, r.score])
  }
  const next = () => {
    const last = index === lines.length - 1
    if (last) recordPractice(LISTENING_MODULE_ID, { correct: scores.filter((s) => s >= 70).length, total: scores.length })
    setIndex(index + 1)
    setInput('')
    setChecked(null)
  }
  const marks = checked?.mode === 'han' ? scoreHan(line.zh, [input]).marks : null

  return (
    <Card className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-blossom-700">
          Nghe viết lại · Câu {index + 1}/{lines.length}
        </h2>
        {scores.length > 0 && (
          <p className="text-xs text-ink-muted">Điểm TB: {Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)}</p>
        )}
      </div>
      <p className="text-sm text-ink-muted">Nghe câu (nghe lại bao nhiêu lần cũng được), rồi gõ lại bằng chữ Hán hoặc Pinyin không cần dấu thanh (ví dụ: ni hao). Dấu câu và khoảng trắng không tính.</p>
      {canSpeak(line.zh) ? (
        <AudioButton text={line.zh} label={`câu ${index + 1}`} />
      ) : (
        <p role="status" className="text-sm text-ink-muted">
          Thiết bị chưa có giọng đọc tiếng Trung nên chưa nghe được câu này (xem thông báo ở đầu trang).
        </p>
      )}
      <form
        className="flex flex-col gap-3 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault()
          if (checked) next()
          else check()
        }}
      >
        <label className="flex-1">
          <span className="sr-only">Câu bạn nghe được</span>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            readOnly={!!checked}
            autoComplete="off"
            lang="zh-CN"
            placeholder="Gõ câu bạn nghe được…"
            className="w-full rounded-xl bg-surface px-4 py-3 text-lg ring-1 ring-line focus:ring-2 focus:ring-blossom-400 focus:outline-none"
          />
        </label>
        {checked ? (
          <Button type="submit">
            {index === lines.length - 1 ? 'Xem kết quả' : 'Câu tiếp'}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        ) : (
          <Button type="submit" disabled={!input.trim()}>
            <Check className="size-4" aria-hidden="true" />
            Chấm điểm
          </Button>
        )}
      </form>
      {checked && (
        <div className="rounded-2xl bg-butter-100 px-4 py-3 ring-1 ring-line" aria-live="polite">
          <p className="flex flex-wrap items-baseline gap-2">
            <span className="font-display text-3xl font-extrabold">{checked.score}</span>
            <span className="text-sm text-ink-muted">
              /100 · {scoreLabel(checked.score)} · so theo {checked.mode === 'han' ? 'chữ Hán' : 'Pinyin (không tính dấu thanh)'}
            </span>
          </p>
          <p lang="zh-CN" className="mt-2 font-hanzi text-2xl">
            {marks
              ? marks.map((m, k) => (
                  <span key={k} className={m.ok ? 'text-mint-700' : 'text-[#B5434F] underline decoration-wavy'}>
                    {m.char}
                  </span>
                ))
              : line.zh}
          </p>
          <p className="mt-1 font-semibold text-blossom-700">{line.pinyin}</p>
          {line.vi && <p className="mt-1 text-sm text-ink-muted">{line.vi}</p>}
        </div>
      )}
      {!checked && (
        <Button
          variant="ghost"
          size="sm"
          className="self-start"
          onClick={() => {
            setScores((s) => [...s, 0])
            setChecked({ score: 0, mode: 'pinyin' })
          }}
        >
          <PenLine className="size-4" aria-hidden="true" />
          Bỏ qua, xem đáp án (0 điểm)
        </Button>
      )}
    </Card>
  )
}

/** HSK 4: the book's recordings, with the text hidden until the learner wants it. */
function BookRecordings({ book, lesson }: { book: TextbookBook; lesson: number }) {
  const [shown, setShown] = useState<Set<number>>(() => new Set())
  return (
    <div className="flex flex-col gap-4">
      {bookRecordings(book, lesson).map((r) => {
        const open = shown.has(r.n)
        return (
          <Card key={r.n} className="flex flex-col gap-3">
            <p className="text-sm font-semibold text-lilac-700">{r.title}</p>
            <audio controls preload="none" src={`${import.meta.env.BASE_URL}${r.audio}`} aria-label={`File nghe: ${r.title}`} className="w-full">
              Trình duyệt không phát được file nghe.
            </audio>
            <Button
              size="sm"
              variant="secondary"
              className="self-start"
              aria-expanded={open}
              onClick={() =>
                setShown((s) => {
                  const n = new Set(s)
                  if (open) n.delete(r.n)
                  else n.add(r.n)
                  return n
                })
              }
            >
              {open ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
              {open ? 'Ẩn lời' : 'Nghe xong, hiện lời'}
            </Button>
            {open && (
              <ol className="grid gap-2">
                {r.lines.map((l, i) => (
                  <li key={i} className="rounded-2xl bg-cream px-4 py-2 ring-1 ring-line">
                    {l.speaker && <span className="text-xs font-semibold text-ink-muted">{l.speaker}</span>}
                    <p lang="zh-CN" className="font-hanzi text-lg">
                      {l.zh}
                    </p>
                    <Py>{l.pinyin}</Py>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        )
      })}
    </div>
  )
}
