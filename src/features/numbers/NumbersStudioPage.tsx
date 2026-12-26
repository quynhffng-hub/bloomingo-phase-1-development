import { useMemo, useState } from 'react'
import { ArrowLeft, BookOpen, Calculator, Coins, Delete, Dumbbell, Grid3x3, Layers, ListChecks, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths } from '@/app/navigation'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { ProgressBar } from '@/components/ui/Progress'
import { Tag } from '@/components/ui/StatusBadge'
import { numbersData } from '@/data/content/foundations'
import { curriculumStages } from '@/data/curriculum/stages'
import { formatSource, resolveCards } from '@/features/lessons/content'
import { LessonCardView } from '@/features/lessons/LessonCards'
import { LessonList } from '@/features/lessons/LessonList'
import { createRng } from '@/features/lessons/quiz'
import { AudioButton } from '@/features/practice/AudioButton'
import { Flashcards } from '@/features/practice/Flashcards'
import { ModuleProgress } from '@/features/practice/ModuleProgress'
import { PracticeMenu } from '@/features/practice/PracticeRun'
import { SpeechSupportNotice } from '@/features/practice/SpeechSettings'
import { RelatedGames } from '@/features/games/RelatedGames'
import { StudioTabs } from '@/features/practice/StudioTabs'
import { useLearnerData } from '@/hooks/useLearnerData'
import { usePageTitle } from '@/hooks/usePageTitle'
import { cn } from '@/utils/cn'
import { buildRounds, compositionRule, FLASH_DECKS, isCorrectBuild, NUMBER_TILES, QUIZ_MODES, type FlashDeck } from './numbersPractice'

const MODULE_ID = 'numbers'
const UNITS = ['s0-u6', 's0-u7']
const TABS = [
  { id: 'bai-hoc', label: 'Bài học', icon: BookOpen },
  { id: 'bang-so', label: 'Bảng số', icon: Grid3x3 },
  { id: 'flashcard', label: 'Flashcard', icon: Layers },
  { id: 'ghep-so', label: 'Ghép số', icon: Calculator },
  { id: 'luyen-tap', label: 'Luyện tập', icon: Dumbbell },
  { id: 'doi-song', label: 'Đời sống', icon: Coins },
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

function TableTab() {
  const [selected, setSelected] = useState(8)
  const item = numbersData.items[selected] ?? numbersData.items[0]!
  const rule = item.number > 10 ? compositionRule(item.number) : undefined
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_minmax(0,20rem)]">
      <div>
        <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10" role="group" aria-label="Bảng số 0–99">
          {numbersData.items.map((n) => (
            <button
              key={n.number}
              type="button"
              aria-pressed={n.number === item.number}
              aria-label={`${n.number}: ${n.hanzi}`}
              onClick={() => setSelected(n.number)}
              className={cn(
                'flex flex-col items-center rounded-xl py-1.5 ring-1 transition',
                n.number === item.number ? 'bg-blossom-600 text-white ring-blossom-600' : 'bg-surface text-ink ring-line hover:ring-blossom-300',
              )}
            >
              <span className="text-[11px] font-semibold opacity-70">{n.number}</span>
              <span lang="zh-CN" className="font-hanzi text-base leading-tight">
                {n.hanzi}
              </span>
            </button>
          ))}
        </div>
        <Card padding="sm" className="mt-5">
          <p className="mb-2 font-display text-lg font-extrabold">Đơn vị lớn</p>
          <ul className="grid gap-2 sm:grid-cols-2">
            {numbersData.units.map((u) => (
              <li key={u.hanzi} className="flex items-baseline gap-3 rounded-2xl bg-cream px-3 py-2 ring-1 ring-line">
                <span lang="zh-CN" className="font-hanzi text-2xl">
                  {u.hanzi}
                </span>
                <span className="font-semibold text-blossom-700">{u.pinyin}</span>
                <span className="text-sm text-ink-muted">
                  {u.meaningVi} · {u.value.toLocaleString('vi-VN')}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
      <Card as="section" aria-live="polite" aria-label={`Chi tiết số ${item.number}`} className="h-fit lg:sticky lg:top-6">
        <p className="text-sm font-semibold text-ink-muted">Số {item.number}</p>
        <p lang="zh-CN" className="mt-1 font-hanzi text-6xl text-ink">
          {item.hanzi}
        </p>
        <p className="mt-2 font-display text-2xl font-black text-blossom-700">{item.pinyin}</p>
        <p className="text-lg">{item.meaningVi}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <AudioButton text={item.hanzi} label={item.hanzi} />
          <Tag>{item.derivedByRule ? 'Ghép theo quy tắc của tài liệu' : 'Có trong bảng của tài liệu'}</Tag>
        </div>
        {rule && (
          <p className="mt-4 rounded-2xl bg-lilac-100 p-3 text-sm ring-1 ring-lilac-200">
            <span className="font-semibold">Quy tắc: </span>
            {rule.ruleVi}
          </p>
        )}
        <p className="mt-4 text-xs text-ink-muted">Nguồn: {formatSource(item.number <= 10 ? 'REF-N p.1' : 'REF-N p.1–3')}</p>
      </Card>
    </div>
  )
}

function FlashcardTab() {
  const [deck, setDeck] = useState<FlashDeck | null>(null)
  const [seed] = useState(() => Date.now())
  const items = useMemo(() => (deck ? deck.items(createRng(seed)) : []), [deck, seed])
  if (deck) return <Flashcards moduleId={MODULE_ID} items={items} onExit={() => setDeck(null)} />
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {FLASH_DECKS.map((d) => (
        <button
          key={d.id}
          type="button"
          onClick={() => setDeck(d)}
          className="flex h-full flex-col rounded-3xl bg-surface p-5 text-left shadow-soft ring-1 ring-line/70 transition hover:-translate-y-0.5 hover:shadow-lift"
        >
          <span className="font-display text-lg font-extrabold">{d.title}</span>
          <span className="mt-1 text-sm text-ink-muted">{d.body}</span>
        </button>
      ))}
    </div>
  )
}

function BuildTab() {
  const { recordPractice } = useLearnerData()
  const [seed, setSeed] = useState(() => Date.now())
  const rounds = useMemo(() => buildRounds(8, createRng(seed)), [seed])
  const [index, setIndex] = useState(0)
  const [tiles, setTiles] = useState<string[]>([])
  const [checked, setChecked] = useState<boolean | null>(null)
  const [score, setScore] = useState(0)
  const round = rounds[index]

  if (!round) {
    return (
      <div className="text-center">
        <p className="font-display text-2xl font-black">
          Ghép đúng {score}/{rounds.length} số
        </p>
        <Button
          className="mt-5"
          onClick={() => {
            setSeed(Date.now())
            setIndex(0)
            setScore(0)
          }}
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          Ghép lại
        </Button>
      </div>
    )
  }

  const check = () => {
    const ok = isCorrectBuild(round, tiles)
    setChecked(ok)
    if (ok) setScore((s) => s + 1)
  }
  const next = () => {
    if (index === rounds.length - 1) recordPractice(MODULE_ID, { correct: score, total: rounds.length })
    setIndex((i) => i + 1)
    setTiles([])
    setChecked(null)
  }
  const rule = compositionRule(round.number)

  return (
    <div>
      <div className="mb-2 flex items-center justify-between text-xs font-semibold text-ink-muted">
        <span>
          Số {index + 1}/{rounds.length}
        </span>
        <span>Đúng: {score}</span>
      </div>
      <ProgressBar value={(index / rounds.length) * 100} label="Tiến trình ghép số" className="mb-5" />
      <p className="text-sm font-semibold text-blossom-700">Ghép số bằng chữ Hán</p>
      <p className="mt-1 text-xl font-extrabold">
        Viết số <span className="font-display text-3xl text-blossom-700">{round.number}</span>
      </p>
      <div aria-live="polite" aria-label="Số bạn đã ghép" className="mt-4 flex min-h-20 items-center gap-2 rounded-2xl bg-cream px-4 py-3 ring-1 ring-line">
        {tiles.length === 0 ? (
          <span className="text-sm text-ink-muted">Chọn các ô bên dưới…</span>
        ) : (
          <span lang="zh-CN" className="font-hanzi text-5xl">
            {tiles.join('')}
          </span>
        )}
      </div>
      <div className="mt-4 grid grid-cols-5 gap-2" role="group" aria-label="Ô chữ số">
        {NUMBER_TILES.map((t) => (
          <button
            key={t.hanzi}
            type="button"
            disabled={checked !== null || tiles.length >= 3}
            onClick={() => setTiles((x) => [...x, t.hanzi])}
            aria-label={`${t.hanzi} ${t.pinyin}`}
            className="flex flex-col items-center rounded-2xl bg-surface py-2 ring-1 ring-line transition hover:ring-blossom-300 disabled:opacity-50"
          >
            <span lang="zh-CN" className="font-hanzi text-2xl">
              {t.hanzi}
            </span>
            <span className="text-xs text-ink-muted">{t.pinyin}</span>
          </button>
        ))}
      </div>
      {checked !== null && (
        <p className={cn('mt-4 rounded-2xl p-4 text-[15px] leading-relaxed ring-1', checked ? 'bg-mint-100 ring-mint-200' : 'bg-butter-100 ring-butter-200')}>
          <span className="font-semibold">{checked ? 'Chính xác! ' : 'Chưa đúng. '}</span>
          {round.number} ={' '}
          <span lang="zh-CN" className="font-hanzi">
            {round.hanzi}
          </span>{' '}
          ({round.pinyin}, {round.meaningVi}). {rule?.ruleVi}
        </p>
      )}
      <div className="mt-5 flex flex-wrap justify-end gap-3">
        {checked === null ? (
          <>
            <Button variant="ghost" disabled={tiles.length === 0} onClick={() => setTiles((x) => x.slice(0, -1))}>
              <Delete className="size-4" aria-hidden="true" />
              Xoá
            </Button>
            <Button disabled={tiles.length === 0} onClick={check}>
              Kiểm tra
            </Button>
          </>
        ) : (
          <Button onClick={next}>{index === rounds.length - 1 ? 'Xem kết quả' : 'Tiếp tục'}</Button>
        )}
      </div>
    </div>
  )
}

function LifeTab() {
  const cards = [
    ...resolveCards({ kind: 'numberUnits' }),
    ...resolveCards({ kind: 'numbersInLife', sections: ['time', 'age', 'moneyUnits', 'prices', 'dates', 'digits', 'rooms', 'decimals', 'fractions', 'percent', 'ordinals'] }),
  ]
  return (
    <ul className="grid gap-4 lg:grid-cols-2">
      {cards.map((c) => (
        <li key={c.id}>
          <Card className="h-full">
            <LessonCardView card={c} />
          </Card>
        </li>
      ))}
    </ul>
  )
}

export function NumbersStudioPage() {
  usePageTitle('Số đếm')
  return (
    <div className="flex flex-col gap-6">
      <Link to={paths.learn} className="inline-flex w-fit items-center gap-1.5 rounded-full px-1 text-sm font-semibold text-ink-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Học tập
      </Link>
      <PageHeader
        eyebrow="Học tập"
        title="Số đếm"
        description="Từ 0–10 đến số lớn, giờ, tuổi, tiền và ngày tháng — học theo bài, tra bảng số, lật flashcard, ghép số và luyện tập."
        actions={
          <ButtonLink to={paths.lesson('s0-u6-l1')} size="sm">
            Bắt đầu từ bài đầu tiên
          </ButtonLink>
        }
        aside={<ModuleProgress moduleId={MODULE_ID} unitIds={UNITS} />}
      />
      <SpeechSupportNotice />
      <RelatedGames moduleId="numbers" />
      <StudioTabs tabs={TABS} label="Số đếm">
        {(tab) => (
          <>
            {tab === 'bai-hoc' && <LessonsTab />}
            {tab === 'bang-so' && <TableTab />}
            {tab === 'flashcard' && <FlashcardTab />}
            {tab === 'ghep-so' && <BuildTab />}
            {tab === 'luyen-tap' && <PracticeMenu moduleId={MODULE_ID} options={QUIZ_MODES} icon={ListChecks} />}
            {tab === 'doi-song' && <LifeTab />}
          </>
        )}
      </StudioTabs>
    </div>
  )
}
