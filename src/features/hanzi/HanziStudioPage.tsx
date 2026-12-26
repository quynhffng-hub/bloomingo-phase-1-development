import { useMemo, useState } from 'react'
import { ArrowLeft, BookOpen, Brush, Dumbbell, GitCompare, Layers, Library, ListChecks, PenLine, Search, Shapes } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths } from '@/app/navigation'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { Tag } from '@/components/ui/StatusBadge'
import { hanziData } from '@/data/content/foundations'
import { curriculumStages } from '@/data/curriculum/stages'
import { formatSource, resolveCards } from '@/features/lessons/content'
import { LessonCardView } from '@/features/lessons/LessonCards'
import { LessonList } from '@/features/lessons/LessonList'
import { buildQuiz, createRng } from '@/features/lessons/quiz'
import { AudioButton } from '@/features/practice/AudioButton'
import { Flashcards } from '@/features/practice/Flashcards'
import { ModuleProgress } from '@/features/practice/ModuleProgress'
import { PracticeMenu, PracticeRun } from '@/features/practice/PracticeRun'
import { SpeechSupportNotice } from '@/features/practice/SpeechSettings'
import { RelatedGames } from '@/features/games/RelatedGames'
import { StudioTabs } from '@/features/practice/StudioTabs'
import { useLearnerData } from '@/hooks/useLearnerData'
import { usePageTitle } from '@/hooks/usePageTitle'
import { cn } from '@/utils/cn'
import { stripTone, toneLabel } from '@/utils/pinyin'
import { beginnerCharacters, findCharacter } from './characters'
import { CHARACTER_SETS, learnedHanziId, MODULE_ID, QUIZ_MODES, toFlash, WRITING_SETS, type CharacterSet } from './hanziPractice'
import { StrokeOrderAnimation } from './StrokeDiagrams'
import { hasStrokeData, STROKE_DATA_CREDIT, strokeCountOf } from './strokeOrder'
import { WritingSession } from './WritingPad'
import { BasicStrokeDetail } from './BasicStrokeDetail'
import { StrokeBreakdown } from './StrokeBreakdown'

const UNITS = ['s0-u8', 's0-u9']
const TABS = [
  { id: 'bai-hoc', label: 'Bài học', icon: BookOpen },
  { id: 'kho-chu', label: 'Kho chữ', icon: Library },
  { id: 'net-viet', label: 'Nét & thứ tự viết', icon: Brush },
  { id: 'bo-thu', label: 'Bộ thủ', icon: Shapes },
  { id: 'luyen-viet', label: 'Luyện viết', icon: PenLine },
  { id: 'flashcard', label: 'Flashcard', icon: Layers },
  { id: 'phan-biet', label: 'Phân biệt chữ', icon: GitCompare },
  { id: 'luyen-tap', label: 'Luyện tập', icon: Dumbbell },
]

function LessonsTab() {
  const units = curriculumStages[0]?.units.filter((u) => UNITS.includes(u.id)) ?? []
  return (
    <div className="flex flex-col gap-5">
      {units.map((u) => (
        <section key={u.id} aria-labelledby={`unit-${u.id}`}>
          <h3 id={`unit-${u.id}`} className="mb-2 text-sm font-semibold text-ink-muted">
            Bài {u.order}: {u.title}
          </h3>
          <LessonList lessonIds={u.lessonIds} />
        </section>
      ))}
    </div>
  )
}

const normalize = (s: string) => stripTone(s.toLowerCase().normalize('NFC')).replace(/\s+/g, '')

function CatalogueTab() {
  const { progress } = useLearnerData()
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState('人')
  const list = useMemo(() => {
    const q = query.trim()
    if (!q) return beginnerCharacters
    const nq = normalize(q)
    return beginnerCharacters.filter((c) => c.hanzi.includes(q) || normalize(c.pinyin).includes(nq) || c.meanings.some((m) => m.toLowerCase().includes(q.toLowerCase())))
  }, [query])
  const char = findCharacter(selected) ?? beginnerCharacters[0]
  const strokes = char ? strokeCountOf(char.hanzi) : undefined
  const learned = char ? progress.learnedWordIds.includes(learnedHanziId(char.hanzi)) : false

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_minmax(0,22rem)]">
      <div>
        <label className="relative mb-3 block">
          <span className="sr-only">Tìm chữ theo chữ Hán, Pinyin hoặc nghĩa</span>
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm: 人, ren, người…"
            className="w-full rounded-full bg-surface py-2.5 pr-4 pl-9 ring-1 ring-line focus:ring-2 focus:ring-blossom-400 focus:outline-none"
          />
        </label>
        <p className="mb-2 text-xs text-ink-muted" aria-live="polite">
          {list.length} chữ · tổng hợp từ tài liệu Pinyin, Thanh điệu, Số đếm và Chữ Hán
        </p>
        {list.length === 0 ? (
          <p className="rounded-2xl bg-cream p-6 text-center text-ink-muted ring-1 ring-line">Không tìm thấy chữ phù hợp. Thử Pinyin không dấu hoặc nghĩa tiếng Việt.</p>
        ) : (
          <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-8 xl:grid-cols-10" role="group" aria-label="Danh sách chữ">
            {list.map((c) => (
              <button
                key={c.hanzi}
                type="button"
                aria-pressed={c.hanzi === char?.hanzi}
                aria-label={`${c.hanzi} ${c.pinyin}: ${c.meanings[0]}`}
                onClick={() => setSelected(c.hanzi)}
                className={cn(
                  'relative flex flex-col items-center rounded-xl py-1.5 ring-1 transition',
                  c.hanzi === char?.hanzi ? 'bg-blossom-600 text-white ring-blossom-600' : 'bg-surface text-ink ring-line hover:ring-blossom-300',
                )}
              >
                <span lang="zh-CN" className="font-hanzi text-xl leading-tight">
                  {c.hanzi}
                </span>
                <span className="text-[11px] font-semibold opacity-75">{c.pinyin}</span>
                {progress.learnedWordIds.includes(learnedHanziId(c.hanzi)) && <span className="absolute top-1 right-1 size-1.5 rounded-full bg-mint-600" aria-hidden="true" />}
              </button>
            ))}
          </div>
        )}
      </div>
      {char && (
        <Card as="section" aria-live="polite" aria-label={`Chi tiết chữ ${char.hanzi}`} className="h-fit lg:sticky lg:top-6">
          <div className="flex items-start gap-4">
            <p lang="zh-CN" className="font-hanzi text-7xl leading-none text-ink">
              {char.hanzi}
            </p>
            <div>
              <p className="font-display text-2xl font-black text-blossom-700">{char.pinyin}</p>
              <p className="text-sm font-semibold text-ink-muted">{toneLabel(char.tone)}</p>
              {learned && <Tag className="mt-1">Đã nhớ</Tag>}
            </div>
          </div>
          <p className="mt-3 text-lg">{char.meanings.join('; ')}</p>
          {char.radicalOf && (
            <p className="mt-2 text-sm text-ink-muted">
              Cũng là bộ thủ{char.radicalOf.forms.length ? ` · dạng khác: ${char.radicalOf.forms.join(', ')}` : ''}
            </p>
          )}
          <div className="mt-3">
            <AudioButton text={char.hanzi} label={char.hanzi} />
          </div>
          {strokes && (
            <div className="mt-4">
              <p className="mb-2 text-sm font-semibold">Thứ tự viết · {strokes} nét</p>
              <StrokeBreakdown key={char.hanzi} hanzi={char.hanzi} compact />
              <details className="mt-2 text-sm">
                <summary className="cursor-pointer font-semibold text-blossom-700">Xem hoạt ảnh viết</summary>
                <div className="mt-2">
                  <StrokeOrderAnimation key={char.hanzi} hanzi={char.hanzi} size={128} />
                </div>
              </details>
            </div>
          )}
          {char.words.length > 0 && (
            <div className="mt-4">
              <p className="mb-1 text-sm font-semibold">Từ / ví dụ</p>
              <ul className="flex flex-col gap-1.5">
                {char.words.slice(0, 6).map((w) => (
                  <li key={w.hanzi} className="rounded-xl bg-cream px-3 py-1.5 text-sm ring-1 ring-line">
                    <span lang="zh-CN" className="font-hanzi text-base">
                      {w.hanzi}
                    </span>{' '}
                    <span className="font-semibold text-blossom-700">{w.pinyin}</span>
                    {w.meaningVi && <span className="text-ink-muted"> — {w.meaningVi}</span>}
                    {w.unverified && <span className="ml-1 text-xs text-ink-muted italic">(mẫu dự án, chưa đối chiếu nguồn)</span>}
                    <AudioButton text={w.hanzi} label={w.hanzi} className="ml-2 align-middle" />
                  </li>
                ))}
              </ul>
            </div>
          )}
          {char.sentences.length > 0 && (
            <div className="mt-4">
              <p className="mb-1 text-sm font-semibold">Câu ví dụ</p>
              <p className="mb-1 text-xs text-ink-muted">
                {char.sentences.every((s) => s.verified)
                  ? 'Câu mẫu của dự án, đã đối chiếu đề cương HSK 3.1 và từ điển CC-CEDICT.'
                  : 'Có câu từ dữ liệu mẫu ban đầu, chưa đối chiếu nguồn.'}
              </p>
              <ul className="flex flex-col gap-2">
                {char.sentences.slice(0, 2).map((s) => (
                  <li key={s.zh} className="text-sm">
                    <span lang="zh-CN" className="block font-hanzi text-base">
                      {s.zh}
                    </span>
                    <span className="block text-blossom-700">{s.pinyin}</span>
                    <span className="block text-ink-muted">{s.vi}</span>
                    <AudioButton text={s.zh} label={s.zh} className="mt-1" />
                  </li>
                ))}
              </ul>
            </div>
          )}
          <p className="mt-4 text-xs text-ink-muted">
            Nguồn: {[...new Set(char.sources)].slice(0, 4).map(formatSource).join('; ')}
            {strokes ? ` · ${STROKE_DATA_CREDIT}` : ''}
          </p>
        </Card>
      )}
    </div>
  )
}

const ANALYSIS_CHARS = ['水', ...new Set(hanziData.strokeOrderRules.map((r) => r.example.hanzi))].filter(hasStrokeData)

function StrokeAnalysis() {
  const [hanzi, setHanzi] = useState(ANALYSIS_CHARS[0] ?? '水')
  const options = useMemo(() => beginnerCharacters.filter((c) => hasStrokeData(c.hanzi)), [])
  return (
    <Card>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Chữ ví dụ" className="flex flex-wrap gap-1.5">
          {ANALYSIS_CHARS.map((c) => (
            <button
              key={c}
              type="button"
              lang="zh-CN"
              aria-pressed={c === hanzi}
              onClick={() => setHanzi(c)}
              className={cn(
                'rounded-xl px-3 py-1 font-hanzi text-xl ring-1 transition',
                c === hanzi ? 'bg-blossom-600 text-white ring-blossom-600' : 'bg-surface ring-line hover:ring-blossom-300',
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <label className="flex w-full min-w-0 items-center gap-2 text-sm sm:ml-auto sm:w-auto">
          <span className="shrink-0">Chữ khác:</span>
          <select
            value={ANALYSIS_CHARS.includes(hanzi) ? '' : hanzi}
            onChange={(e) => e.target.value && setHanzi(e.target.value)}
            className="min-w-0 flex-1 rounded-xl bg-surface px-2 py-1.5 ring-1 ring-line focus:ring-2 focus:ring-blossom-400 focus:outline-none"
          >
            <option value="">— chọn —</option>
            {options.map((c) => (
              <option key={c.hanzi} value={c.hanzi}>
                {c.hanzi} {c.pinyin} · {c.meanings[0]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <StrokeBreakdown key={hanzi} hanzi={hanzi} />
    </Card>
  )
}

function BasicStrokePicker() {
  const [id, setId] = useState(hanziData.basicStrokes[0]?.id ?? '')
  const stroke = hanziData.basicStrokes.find((s) => s.id === id) ?? hanziData.basicStrokes[0]
  return (
    <Card>
      <div role="group" aria-label="8 nét cơ bản" className="mb-4 flex flex-wrap gap-1.5">
        {hanziData.basicStrokes.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-pressed={s.id === stroke?.id}
            onClick={() => setId(s.id)}
            className={cn(
              'rounded-full px-3 py-1.5 text-sm font-semibold ring-1 transition',
              s.id === stroke?.id ? 'bg-blossom-600 text-white ring-blossom-600' : 'bg-surface text-ink-muted ring-line hover:text-ink',
            )}
          >
            {s.nameVi}{' '}
            <span lang="zh-CN" className="font-hanzi">
              {s.nameZh}
            </span>
          </button>
        ))}
      </div>
      {stroke && <BasicStrokeDetail key={stroke.id} stroke={stroke} />}
    </Card>
  )
}

function StrokesTab() {
  return (
    <div className="flex flex-col gap-8">
      <section aria-labelledby="stroke-analysis">
        <h3 id="stroke-analysis" className="mb-1 font-display text-xl font-extrabold">
          Phân tích thứ tự viết
        </h3>
        <p className="mb-3 text-sm text-ink-muted">Số thứ tự đặt cạnh điểm đặt bút, mũi tên chỉ hướng viết của từng nét. Xem lần lượt hoặc chạm vào một nét để đọc giải thích.</p>
        <StrokeAnalysis />
      </section>

      <section aria-labelledby="basic-strokes">
        <h3 id="basic-strokes" className="mb-1 font-display text-xl font-extrabold">
          8 nét cơ bản
        </h3>
        <p className="mb-3 text-sm text-ink-muted">Chọn một nét để xem hình dáng, hướng bút và cách viết.</p>
        <BasicStrokePicker />
      </section>

      <section aria-labelledby="order-rules">
        <h3 id="order-rules" className="mb-3 font-display text-xl font-extrabold">
          Quy tắc thứ tự viết
        </h3>
        <ul className="grid gap-4 md:grid-cols-2">
          {hanziData.strokeOrderRules.map((r, i) => {
            return (
              <li key={r.id}>
                <Card className="flex h-full flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-ink-muted">Quy tắc {i + 1}</p>
                    <p className="font-display text-lg font-extrabold">{r.ruleVi}</p>
                    <p className="mt-1 text-sm">
                      Ví dụ:{' '}
                      <span lang="zh-CN" className="font-hanzi text-2xl">
                        {r.example.hanzi}
                      </span>{' '}
                      {r.example.pinyin && <span className="font-semibold text-blossom-700">{r.example.pinyin}</span>}
                    </p>
                    <p className="mt-1 text-xs text-ink-muted">Nguồn: {r.sources.map(formatSource).join('; ')}</p>
                  </div>
                  <StrokeOrderAnimation hanzi={r.example.hanzi} size={112} />
                </Card>
              </li>
            )
          })}
        </ul>
      </section>

      <section aria-labelledby="supp-rules">
        <h3 id="supp-rules" className="mb-3 font-display text-xl font-extrabold">
          Quy tắc bổ sung
        </h3>
        <ul className="grid gap-2 md:grid-cols-2">
          {hanziData.supplementaryRules.map((r) => (
            <li key={r.id} className="rounded-2xl bg-cream p-3 text-sm ring-1 ring-line">
              {r.ruleVi}{' '}
              <span lang="zh-CN" className="font-hanzi text-lg">
                {r.examples.map((e) => e.hanzi).join('、')}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs text-ink-muted">
          Hoạt ảnh từng nét: {STROKE_DATA_CREDIT} (
          <a className="underline" href={`${import.meta.env.BASE_URL}strokes/ARPHICPL.TXT`} target="_blank" rel="noreferrer">
            xem giấy phép
          </a>
          ). Thứ tự nét của các chữ ví dụ đã được đối chiếu với quy tắc của tài liệu.
        </p>
      </section>
    </div>
  )
}

function RadicalsTab() {
  const cards = useMemo(() => resolveCards({ kind: 'radicals', from: 0, to: hanziData.radicalsLevel1.length - 1 }), [])
  const items = cards.filter((c) => c.kind === 'item')
  const [selected, setSelected] = useState(items[0]?.id ?? '')
  const card = items.find((c) => c.id === selected) ?? items[0]
  const pending = hanziData.radicalsLevel1.filter((r) => r.flags.length > 0)
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,18rem)_1fr]">
      <div>
        <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Bộ thủ cấp 1">
          {items.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={c.id === card?.id}
              aria-label={`Bộ ${c.kind === 'item' ? c.big : ''}`}
              onClick={() => setSelected(c.id)}
              className={cn(
                'rounded-xl py-2 font-hanzi text-2xl ring-1 transition',
                c.id === card?.id ? 'bg-blossom-600 text-white ring-blossom-600' : 'bg-surface ring-line hover:ring-blossom-300',
              )}
            >
              <span lang="zh-CN">{c.kind === 'item' ? c.big : ''}</span>
            </button>
          ))}
        </div>
        {pending.length > 0 && (
          <p className="mt-3 text-xs text-ink-muted">
            Đang chờ kiểm duyệt, chưa đưa vào bài:{' '}
            <span lang="zh-CN" className="font-hanzi">
              {pending.map((r) => r.radical).join('、')}
            </span>
          </p>
        )}
      </div>
      {card && (
        <Card aria-live="polite">
          <LessonCardView card={card} />
          {card.kind === 'item' && hasStrokeData(card.big) && (
            <div className="mt-5 border-t border-line pt-4">
              <p className="mb-2 font-display text-lg font-extrabold">Cách viết bộ {card.big}</p>
              <StrokeBreakdown key={card.big} hanzi={card.big} compact />
            </div>
          )}
        </Card>
      )}
    </div>
  )
}

function SetPicker({ sets, onPick }: { sets: CharacterSet[]; onPick: (s: CharacterSet) => void }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {sets.map((d) => (
        <button
          key={d.id}
          type="button"
          onClick={() => onPick(d)}
          className="flex h-full flex-col rounded-3xl bg-surface p-5 text-left shadow-soft ring-1 ring-line/70 transition hover:-translate-y-0.5 hover:shadow-lift"
        >
          <span className="font-display text-lg font-extrabold">{d.title}</span>
          <span lang="zh-CN" className="mt-1 text-sm text-ink-muted">
            {d.body}
          </span>
        </button>
      ))}
    </div>
  )
}

function WritingTab() {
  const [set, setSet] = useState<CharacterSet | null>(null)
  const [seed] = useState(() => Date.now())
  const chars = useMemo(() => (set ? set.characters(createRng(seed)) : []), [set, seed])
  if (set) return <WritingSession characters={chars} moduleId={MODULE_ID} onExit={() => setSet(null)} />
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-ink-muted">Tô theo chữ mờ trên ô 米字格 bằng chuột, ngón tay hoặc bút, rồi tự đánh giá. Ứng dụng chưa chấm chữ viết tự động.</p>
      <SetPicker sets={WRITING_SETS} onPick={setSet} />
    </div>
  )
}

function FlashcardTab() {
  const [set, setSet] = useState<CharacterSet | null>(null)
  const [seed] = useState(() => Date.now())
  const items = useMemo(() => (set ? set.characters(createRng(seed)).map(toFlash) : []), [set, seed])
  if (set) return <Flashcards moduleId={MODULE_ID} items={items} onExit={() => setSet(null)} learnedId={(i) => learnedHanziId(i.front)} />
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-ink-muted">Chữ bạn đánh dấu “Đã nhớ” được cộng vào mục “Từ đã học” ở Trang chủ.</p>
      <SetPicker sets={CHARACTER_SETS} onPick={setSet} />
    </div>
  )
}

function ConfusableTab() {
  const [practice, setPractice] = useState(false)
  if (practice) return <PracticeRun moduleId={MODULE_ID} build={(rng) => buildQuiz({ type: 'quiz', generator: 'confusable', count: 10 }, rng)} onExit={() => setPractice(false)} />
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <p className="flex-1 text-sm text-ink-muted">{hanziData.confusableNote}</p>
        <Button onClick={() => setPractice(true)}>
          <ListChecks className="size-4" aria-hidden="true" />
          Luyện phân biệt (10 câu)
        </Button>
      </div>
      <ul className="grid gap-4 lg:grid-cols-2">
        {hanziData.confusableSets.map((set) => (
          <li key={set.id}>
            <Card className="h-full">
              <p className="font-display text-lg font-extrabold">{set.titleVi}</p>
              <p className="mt-1 text-sm text-ink-muted">{set.noteVi}</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {set.items.map((item) => (
                  <div key={item.label} className="rounded-2xl bg-cream p-3 ring-1 ring-line">
                    <p className="font-semibold">
                      <span lang="zh-CN" className="font-hanzi text-3xl">
                        {item.radical}
                      </span>{' '}
                      <span className="text-sm text-blossom-700">{item.pinyin}</span>
                    </p>
                    <p className="text-sm">{item.meaningVi}</p>
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {item.examples.map((e) => (
                        <li key={e.hanzi} className="rounded-xl bg-surface px-2 py-1 text-sm ring-1 ring-line">
                          <span lang="zh-CN" className="font-hanzi text-lg">
                            {e.hanzi}
                          </span>{' '}
                          <span className="text-xs text-ink-muted">
                            {e.pinyin} · {e.meaningVi}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-xs text-ink-muted">
                {set.basis === 'source-contrast' ? 'Tài liệu nguồn so sánh trực tiếp' : 'Ghép từ hai thẻ bộ thủ của tài liệu'} · Nguồn: {formatSource(set.noteSource)}
              </p>
            </Card>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function HanziStudioPage() {
  usePageTitle('Chữ Hán')
  return (
    <div className="flex flex-col gap-6">
      <Link to={paths.learn} className="inline-flex w-fit items-center gap-1.5 rounded-full px-1 text-sm font-semibold text-ink-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Học tập
      </Link>
      <PageHeader
        eyebrow="Học tập"
        title="Chữ Hán"
        description="Nét cơ bản, thứ tự viết, bộ thủ và cấu tạo chữ — học theo bài, tra kho chữ, luyện viết, lật flashcard, phân biệt chữ dễ nhầm và luyện tập."
        actions={
          <ButtonLink to={paths.lesson('s0-u8-l1')} size="sm">
            Bắt đầu từ bài đầu tiên
          </ButtonLink>
        }
        aside={<ModuleProgress moduleId={MODULE_ID} unitIds={UNITS} />}
      />
      <SpeechSupportNotice />
      <RelatedGames moduleId="hanzi" />
      <StudioTabs tabs={TABS} label="Chữ Hán">
        {(tab) => (
          <>
            {tab === 'bai-hoc' && <LessonsTab />}
            {tab === 'kho-chu' && <CatalogueTab />}
            {tab === 'net-viet' && <StrokesTab />}
            {tab === 'bo-thu' && <RadicalsTab />}
            {tab === 'luyen-viet' && <WritingTab />}
            {tab === 'flashcard' && <FlashcardTab />}
            {tab === 'phan-biet' && <ConfusableTab />}
            {tab === 'luyen-tap' && <PracticeMenu moduleId={MODULE_ID} options={QUIZ_MODES} icon={ListChecks} />}
          </>
        )}
      </StudioTabs>
    </div>
  )
}
