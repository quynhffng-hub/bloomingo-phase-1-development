import { useMemo, useState } from 'react'
import { ArrowLeft, CalendarCheck, Dumbbell, Layers, Library, ListChecks, Search } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { paths } from '@/app/navigation'
import { PageHeader } from '@/components/ui/PageHeader'
import { Button } from '@/components/ui/Button'
import { Tag } from '@/components/ui/StatusBadge'
import { curriculumStages } from '@/data/curriculum/stages'
import { hsk1VocabularyMeta } from '@/data/content/vocabulary'
import { formatSource } from '@/features/lessons/content'
import { createRng } from '@/features/lessons/quiz'
import { AudioButton } from '@/features/practice/AudioButton'
import { Flashcards } from '@/features/practice/Flashcards'
import { PracticeMenu } from '@/features/practice/PracticeRun'
import { SpeechSupportNotice } from '@/features/practice/SpeechSettings'
import { RelatedGames } from '@/features/games/RelatedGames'
import { PinyinToggle, Py } from '@/features/pinyin-toggle/PinyinToggle'
import { FlashcardDeck } from '@/features/practice/FlashcardDeck'
import { flashcardsFor, type LessonFlashcard } from './lessonFlashcards'
import { StudioTabs } from '@/features/practice/StudioTabs'
import { useLearnerData } from '@/hooks/useLearnerData'
import { usePageTitle } from '@/hooks/usePageTitle'
import { dueReviewIds } from '@/services/progress/progress'
import { cn } from '@/utils/cn'
import { stripTone } from '@/utils/pinyin'
import { CATEGORY_LABEL, hsk1LessonVocab, unverifiedSample, vocabLibrary, type VocabCategory } from './library'
import { ReviewSession } from './ReviewSession'
import { unitVocabulary } from './unitVocab'
import { DECKS, MODULE_ID, QUIZ_MODES, toFlash, type VocabDeck } from './vocabularyPractice'

const TABS = [
  { id: 'thu-vien', label: 'Thư viện', icon: Library },
  { id: 'flashcard', label: 'Flashcard', icon: Layers },
  { id: 'luyen-tap', label: 'Luyện tập', icon: Dumbbell },
  { id: 'on-tap', label: 'Ôn tập', icon: CalendarCheck },
]
const FILTERS: Array<{ id: VocabCategory | 'all'; label: string }> = [
  { id: 'all', label: 'Tất cả' },
  { id: 'word', label: CATEGORY_LABEL.word },
  { id: 'character', label: CATEGORY_LABEL.character },
  { id: 'number-phrase', label: CATEGORY_LABEL['number-phrase'] },
]
const norm = (s: string) => stripTone(s.toLowerCase().normalize('NFC')).replace(/[\s']+/g, '')

const UNITS = curriculumStages[0]?.units ?? []
const HSK1_LESSONS = hsk1VocabularyMeta.lessons
const hsk1Label = (l: (typeof HSK1_LESSONS)[number]) => `Bài ${l.lesson}: ${l.titleZh} ${l.titleVi}`

function LibraryTab() {
  const { progress } = useLearnerData()
  const [params, setParams] = useSearchParams()
  const hsk1 = HSK1_LESSONS.find((l) => `hsk1-${l.lesson}` === params.get('unit'))?.lesson
  const unit = UNITS.find((u) => u.id === params.get('unit'))?.id ?? (hsk1 ? `hsk1-${hsk1}` : '')
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState<VocabCategory | 'all'>('all')
  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    const base = hsk1 ? hsk1LessonVocab(hsk1) : unit ? unitVocabulary(unit) : vocabLibrary
    return base.filter(
      (v) =>
        (filter === 'all' || v.category === filter) && (!q || v.hanzi.includes(q) || norm(v.pinyin).includes(norm(q)) || v.meaningVi.toLowerCase().includes(q)),
    )
  }, [query, filter, unit, hsk1])

  return (
    <div className="flex flex-col gap-4">
      <label className="relative block">
        <span className="sr-only">Tìm theo chữ Hán, Pinyin hoặc nghĩa</span>
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Tìm: 手机, shouji, điện thoại…"
          className="w-full rounded-full bg-surface py-2.5 pr-4 pl-9 ring-1 ring-line focus:ring-2 focus:ring-blossom-400 focus:outline-none"
        />
      </label>
      <label className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-semibold">Theo bài:</span>
        <select
          value={unit}
          onChange={(e) => setParams(e.target.value ? { unit: e.target.value } : {}, { replace: true })}
          className="rounded-xl bg-surface px-3 py-2 ring-1 ring-line focus:ring-2 focus:ring-blossom-400 focus:outline-none"
        >
          <option value="">Tất cả các bài</option>
          <optgroup label="Lộ trình Bloomingo – Chặng 0">
            {UNITS.map((u) => (
              <option key={u.id} value={u.id}>
                Bài {u.order}: {u.title}
              </option>
            ))}
          </optgroup>
          <optgroup label="Giáo trình chuẩn HSK 1">
            {HSK1_LESSONS.map((l) => (
              <option key={l.lesson} value={`hsk1-${l.lesson}`}>
                {hsk1Label(l)}
              </option>
            ))}
          </optgroup>
        </select>
      </label>
      <div role="group" aria-label="Lọc theo loại" className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={filter === f.id}
            onClick={() => setFilter(f.id)}
            className={cn(
              'rounded-full px-3 py-1.5 text-sm font-semibold ring-1 transition',
              filter === f.id ? 'bg-blossom-600 text-white ring-blossom-600' : 'bg-surface text-ink-muted ring-line hover:text-ink',
            )}
          >
            {f.label}
          </button>
        ))}
      </div>
      <div className="flex justify-end">
        <PinyinToggle />
      </div>
      <p className="text-xs text-ink-muted" aria-live="polite">
        {list.length} mục · lấy từ tài liệu Pinyin, Thanh điệu, Số đếm, Chữ Hán, bảng từ vựng Giáo trình chuẩn HSK 1; Pinyin đã đối chiếu đề cương HSK 3.1 và từ điển CC-CEDICT
      </p>
      {list.length === 0 ? (
        <p className="rounded-2xl bg-cream p-6 text-center text-ink-muted ring-1 ring-line">
          Không tìm thấy mục phù hợp. Thử Pinyin không dấu hoặc nghĩa tiếng Việt.
        </p>
      ) : (
        <ul className="grid gap-2 md:grid-cols-2" aria-label="Danh sách từ vựng">
          {list.map((v) => (
            <li key={v.id} className="flex items-center gap-3 rounded-2xl bg-surface px-4 py-3 shadow-soft ring-1 ring-line/70">
              <span className="shrink-0 text-center">
                <span lang="zh-CN" className="block font-hanzi text-2xl text-ink">
                  {v.hanzi}
                </span>
                <Py className="text-sm">{v.pinyin}</Py>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm">{v.meaningVi}</span>
                {v.example && (
                  <span className="mt-0.5 block text-xs text-ink-muted">
                    <span lang="zh-CN" className="font-hanzi text-sm text-ink">
                      {v.example.zh}
                    </span>
                    <Py className="text-xs font-normal">{v.example.pinyin}</Py> {v.example.vi}
                  </span>
                )}
                <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
                  <Tag>{CATEGORY_LABEL[v.category]}</Tag>
                  {v.hsk1Lesson && <Tag className="bg-lilac-100 text-lilac-700">HSK 1 · Bài {v.hsk1Lesson}</Tag>}
                  {v.hsk2Lesson && <Tag className="bg-lilac-100 text-lilac-700">HSK 2 · Bài {v.hsk2Lesson}</Tag>}
                  {v.hsk3Lesson && <Tag className="bg-lilac-100 text-lilac-700">HSK 3 · Bài {v.hsk3Lesson}</Tag>}
                  {v.hsk4Lesson && <Tag className="bg-lilac-100 text-lilac-700">HSK 4 · Bài {v.hsk4Lesson}</Tag>}
                  {v.partOfSpeech && <span>{v.partOfSpeech}</span>}
                  {progress.learnedWordIds.includes(v.id) && <Tag className="bg-mint-100 text-mint-700">Đã nhớ</Tag>}
                  <span>{formatSource(v.sources[0] ?? '')}</span>
                </span>
              </span>
              <AudioButton text={v.hanzi} label={v.hanzi} />
            </li>
          ))}
        </ul>
      )}
      {unverifiedSample.length > 0 && (
        <details className="rounded-2xl bg-cream p-4 text-sm ring-1 ring-line">
          <summary className="cursor-pointer font-semibold">Dữ liệu mẫu của dự án — chưa đối chiếu nguồn ({unverifiedSample.length} mục)</summary>
          <p className="mt-2 text-xs text-ink-muted">
            Từ `data/hsk1_sample.json` (bộ mẫu ban đầu, không phải danh sách HSK chính thức). Không dùng trong flashcard, luyện tập hay ôn tập cho đến khi được
            kiểm duyệt.
          </p>
          <ul className="mt-2 grid gap-1 sm:grid-cols-2">
            {unverifiedSample.map((v) => (
              <li key={v.id}>
                <span lang="zh-CN" className="font-hanzi">
                  {v.simplified}
                </span>{' '}
                <span className="text-blossom-700">{v.pinyin}</span> — {v.meaningVi}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  )
}

function FlashcardTab() {
  const { progress } = useLearnerData()
  const [deck, setDeck] = useState<VocabDeck | null>(null)
  const [seed] = useState(() => Date.now())
  const [learnedAtStart, setLearnedAtStart] = useState<string[]>([])
  const [laterDeck, setLaterDeck] = useState<LessonFlashcard[] | null>(null)
  const reviewLater = useMemo(() => flashcardsFor(progress.reviewLaterIds), [progress.reviewLaterIds])
  const [hsk1Lesson, setHsk1Lesson] = useState(1)
  const hsk1Cards = useMemo(() => flashcardsFor(hsk1LessonVocab(hsk1Lesson).map((v) => v.id)), [hsk1Lesson])
  const items = useMemo(() => (deck ? deck.items(createRng(seed), learnedAtStart).map(toFlash) : []), [deck, seed, learnedAtStart])
  if (deck && items.length === 0)
    return (
      <div className="text-center">
        <p className="text-ink-muted">Bạn đã nhớ hết các mục trong bộ này.</p>
        <button type="button" className="mt-3 font-semibold text-blossom-700 underline" onClick={() => setDeck(null)}>
          Chọn bộ khác
        </button>
      </div>
    )
  if (deck) return <Flashcards moduleId={MODULE_ID} items={items} onExit={() => setDeck(null)} learnedId={(i) => i.id} />
  if (laterDeck) return <FlashcardDeck cards={laterDeck} onFinish={() => setLaterDeck(null)} finishLabel="Đóng bộ thẻ" />
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3 rounded-3xl bg-butter-100 p-4 ring-1 ring-butter-200">
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-extrabold">Từ cần ôn lại ({reviewLater.length})</p>
          <p className="text-sm text-ink-muted">
            {reviewLater.length > 0 ? 'Các mục bạn đánh dấu “Cần ôn lại” ở flashcard cuối bài học.' : 'Chưa có mục nào. Sau mỗi bài học, thẻ bạn đánh dấu “Cần ôn lại” sẽ xuất hiện ở đây.'}
          </p>
        </div>
        <Button disabled={reviewLater.length === 0} onClick={() => setLaterDeck(reviewLater)}>
          Ôn các từ này
        </Button>
      </div>
      <div className="flex flex-wrap items-end gap-3 rounded-3xl bg-lilac-100 p-4 ring-1 ring-lilac-200">
        <label className="min-w-0 flex-1">
          <span className="block font-display text-lg font-extrabold">Giáo trình chuẩn HSK 1</span>
          <span className="block text-sm text-ink-muted">Từ mới của từng bài, lấy từ bảng Từ vựng của giáo trình.</span>
          <select
            value={hsk1Lesson}
            onChange={(e) => setHsk1Lesson(Number(e.target.value))}
            className="mt-2 w-full rounded-xl bg-surface px-3 py-2 text-sm ring-1 ring-line focus:ring-2 focus:ring-blossom-400 focus:outline-none"
          >
            {HSK1_LESSONS.map((l) => (
              <option key={l.lesson} value={l.lesson}>
                {hsk1Label(l)}
              </option>
            ))}
          </select>
        </label>
        <Button disabled={hsk1Cards.length === 0} onClick={() => setLaterDeck(hsk1Cards)}>
          Học {hsk1Cards.length} thẻ
        </Button>
      </div>
      <p className="text-sm text-ink-muted">Mục bạn đánh dấu “Đã nhớ” được tính vào “Từ đã học” và được hẹn ôn lại ở thẻ Ôn tập.</p>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {DECKS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => {
              setLearnedAtStart(progress.learnedWordIds)
              setDeck(d)
            }}
            className="flex h-full flex-col rounded-3xl bg-surface p-5 text-left shadow-soft ring-1 ring-line/70 transition hover:-translate-y-0.5 hover:shadow-lift"
          >
            <span className="font-display text-lg font-extrabold">{d.title}</span>
            <span className="mt-1 text-sm text-ink-muted">{d.body}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function Stats() {
  const { progress } = useLearnerData()
  const ids = new Set(vocabLibrary.map((v) => v.id))
  const learned = progress.learnedWordIds.filter((id) => ids.has(id)).length
  const due = dueReviewIds(progress).filter((id) => ids.has(id)).length
  return (
    <div className="w-full rounded-2xl bg-surface p-4 text-sm shadow-soft ring-1 ring-line/70 sm:w-72">
      <p className="font-semibold">
        Đã nhớ: {learned}/{vocabLibrary.length} mục
      </p>
      <p className="mt-1 text-ink-muted">Đến hạn ôn hôm nay: {due}</p>
    </div>
  )
}

export function VocabularyStudioPage() {
  usePageTitle('Từ vựng')
  return (
    <div className="flex flex-col gap-6">
      <Link to={paths.learn} className="inline-flex w-fit items-center gap-1.5 rounded-full px-1 text-sm font-semibold text-ink-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Học tập
      </Link>
      <PageHeader
        eyebrow="Học tập"
        title="Từ vựng"
        description="Thư viện dùng chung của chữ, từ và cụm số đã có trong tài liệu nguồn — tra cứu, lật flashcard, luyện tập và ôn tập ngắt quãng."
        aside={<Stats />}
      />
      <SpeechSupportNotice />
      <RelatedGames moduleId="vocabulary" />
      <StudioTabs tabs={TABS} label="Từ vựng">
        {(tab) => (
          <>
            {tab === 'thu-vien' && <LibraryTab />}
            {tab === 'flashcard' && <FlashcardTab />}
            {tab === 'luyen-tap' && <PracticeMenu moduleId={MODULE_ID} options={QUIZ_MODES} icon={ListChecks} />}
            {tab === 'on-tap' && <ReviewSession />}
          </>
        )}
      </StudioTabs>
    </div>
  )
}
