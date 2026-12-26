import { useMemo, useState } from 'react'
import { ArrowLeft, BookOpen, Dumbbell, Grid3x3, Languages, Layers, Ruler, Spline } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths } from '@/app/navigation'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { PageHeader } from '@/components/ui/PageHeader'
import { Tag } from '@/components/ui/StatusBadge'
import { pinyinData } from '@/data/content/foundations'
import { curriculumStages } from '@/data/curriculum/stages'
import { formatContour, formatSource, resolveCards, usableExamples } from '@/features/lessons/content'
import { LessonCardView, ToneContour } from '@/features/lessons/LessonCards'
import { LessonList } from '@/features/lessons/LessonList'
import { Flashcards, type FlashItem } from '@/features/practice/Flashcards'
import { ModuleProgress } from '@/features/practice/ModuleProgress'
import { only, review } from '@/features/practice/bankModes'
import { PracticeMenu, type PracticeOption } from '@/features/practice/PracticeRun'
import { SpeechSupportNotice } from '@/features/practice/SpeechSettings'
import { AudioButton } from '@/features/practice/AudioButton'
import { RelatedGames } from '@/features/games/RelatedGames'
import { StudioTabs } from '@/features/practice/StudioTabs'
import { usePageTitle } from '@/hooks/usePageTitle'
import { cn } from '@/utils/cn'
import { buildMixedQuestions, buildToneQuestions } from './practice'

const TABS = [
  { id: 'bai-hoc', label: 'Bài học', icon: BookOpen },
  { id: 'thanh-mau', label: 'Thanh mẫu', icon: Grid3x3 },
  { id: 'van-mau', label: 'Vận mẫu', icon: Languages },
  { id: 'thanh-dieu', label: 'Thanh điệu', icon: Spline },
  { id: 'quy-tac', label: 'Quy tắc viết', icon: Ruler },
  { id: 'flashcard', label: 'Flashcard', icon: Layers },
  { id: 'luyen-tap', label: 'Luyện tập', icon: Dumbbell },
]

const PINYIN_UNITS = ['s0-u2', 's0-u3', 's0-u4', 's0-u5']

function LessonsTab() {
  const units = curriculumStages[0]?.units.filter((u) => PINYIN_UNITS.includes(u.id)) ?? []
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

function InitialsTab() {
  const [selected, setSelected] = useState('b')
  const init = pinyinData.initials.find((i) => i.symbol === selected) ?? pinyinData.initials[0]!
  const groups = [1, 2, 3, 4, 5, 6].map((n) => pinyinData.initials.filter((i) => i.groupNumber === n))
  const groupLabel = (members: typeof pinyinData.initials) => {
    const first = members[0]
    if (!first) return ''
    const flagged = first.flags.some((f) => f.flagId.endsWith('-group'))
    return `Nhóm ${first.groupNumber}${flagged ? '' : ` — ${first.groupVi}`}`
  }
  const example = usableExamples([init.example])[0]
  const pair = init.aspirationPair

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_minmax(0,22rem)]">
      <div className="flex flex-col gap-4">
        {groups.map((members) => (
          <div key={members[0]?.groupNumber}>
            <p className="mb-2 text-sm font-semibold text-ink-muted">{groupLabel(members)}</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label={groupLabel(members)}>
              {members.map((m) => (
                <button
                  key={m.symbol}
                  type="button"
                  aria-pressed={m.symbol === init.symbol}
                  onClick={() => setSelected(m.symbol)}
                  className={cn(
                    'grid h-14 min-w-14 place-items-center rounded-2xl px-3 font-display text-2xl font-black ring-1 transition',
                    m.symbol === init.symbol ? 'bg-blossom-600 text-white ring-blossom-600' : 'bg-surface text-ink ring-line hover:ring-blossom-300',
                  )}
                >
                  {m.symbol}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <Card as="section" aria-live="polite" aria-label={`Chi tiết thanh mẫu ${init.symbol}`} className="h-fit lg:sticky lg:top-6">
        <div className="flex items-center gap-4">
          <span className="grid size-20 place-items-center rounded-3xl bg-blossom-100 font-display text-5xl font-black text-blossom-700">{init.symbol}</span>
          <div>
            <p className="font-display text-lg font-extrabold">{groupLabel([init])}</p>
            {init.aspirated !== null && (
              <Tag className="mt-1 bg-lilac-100 text-lilac-700">{init.aspirated ? 'Bật hơi' : 'Không bật hơi'}</Tag>
            )}
          </div>
        </div>
        <dl className="mt-4 flex flex-col gap-2 text-sm">
          <div>
            <dt className="text-xs font-semibold text-ink-muted">Gần giống tiếng Việt</dt>
            <dd>{init.approxVi}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold text-ink-muted">Phát âm cụ thể</dt>
            <dd>{init.readingVi}</dd>
          </div>
          {init.guideVi && (
            <div>
              <dt className="text-xs font-semibold text-ink-muted">Hướng dẫn</dt>
              <dd className="leading-relaxed">{init.guideVi}</dd>
            </div>
          )}
        </dl>
        {pair && (
          <p className="mt-4 text-sm">
            Cặp {init.aspirated ? 'không bật hơi' : 'bật hơi'}:{' '}
            <button type="button" onClick={() => setSelected(pair)} className="rounded-lg bg-cream-200 px-2 py-0.5 font-display font-black text-blossom-700 hover:bg-blossom-100">
              {pair}
            </button>
          </p>
        )}
        {example && (
          <p className="mt-4 flex items-baseline gap-3 rounded-2xl bg-cream px-4 py-3 ring-1 ring-line">
            <span lang="zh-CN" className="font-hanzi text-2xl">
              {example.hanzi}
            </span>
            <span>
              <span className="font-semibold text-blossom-700">{example.pinyin}</span>
              {example.meaningVi && <span className="text-sm text-ink-muted"> · {example.meaningVi}</span>}
            </span>
            <AudioButton text={example.hanzi} label={example.hanzi} className="ml-auto self-center" />
          </p>
        )}
        <p className="mt-4 text-xs text-ink-muted">
          Cách đọc mô phỏng chỉ gần đúng; nghe ví dụ bằng giọng đọc của thiết bị. Nguồn: {formatSource('REF-P p.1–5')}
        </p>
      </Card>
    </div>
  )
}

function FinalsTab() {
  const groups = [...new Set(pinyinData.finals.map((f) => f.group))]
  const abbr = pinyinData.spellingRules.find((r) => r.id === 'rule_abbreviation')
  return (
    <div className="flex flex-col gap-5">
      {groups.map((g) => {
        const list = pinyinData.finals.filter((f) => f.group === g)
        return (
          <section key={g} aria-labelledby={`final-${g}`}>
            <h3 id={`final-${g}`} className="mb-2 text-sm font-semibold text-ink-muted">
              {list[0]?.groupVi} ({list.length})
            </h3>
            <ul className="flex flex-wrap gap-2">
              {list.map((f) => (
                <li key={f.symbol} className="rounded-2xl bg-surface px-3 py-2 font-display text-lg font-black ring-1 ring-line">
                  {f.symbol}
                  {f.afterInitialSpelling && <span className="ml-1 text-xs font-semibold text-lilac-700">→ -{f.afterInitialSpelling}</span>}
                </li>
              ))}
            </ul>
          </section>
        )
      })}
      {abbr && (
        <Card padding="sm" className="bg-lilac-100 ring-lilac-200">
          <p className="text-sm">
            <span className="font-semibold">Viết tắt: </span>
            {abbr.ruleVi}{' '}
            {usableExamples(abbr.examples)
              .map((e) => `${e.hanzi} ${e.pinyin}`)
              .join(', ')}
          </p>
        </Card>
      )}
      <p className="text-xs text-ink-muted">
        {String(pinyinData.meta.finalsCountNote ?? '')} Nguồn: {formatSource('REF-P p.1')}
      </p>
    </div>
  )
}

function TonesTab() {
  return (
    <div className="flex flex-col gap-5">
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {pinyinData.tones.map((t) => {
          const ex = usableExamples(t.example ? [t.example] : [])[0]
          return (
            <li key={String(t.tone)}>
              <Card className="h-full">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-4xl font-black text-blossom-700">{t.mark}</p>
                    <p className="mt-1 font-semibold">{t.nameVi}</p>
                    <p className="text-sm text-ink-muted">Độ cao: {formatContour(t.contour)}</p>
                  </div>
                  {t.contour && <ToneContour contour={t.contour} />}
                </div>
                <p className="mt-3 text-sm leading-relaxed">{t.descriptionVi}</p>
                {ex && (
                  <p className="mt-3 text-sm">
                    <span lang="zh-CN" className="font-hanzi text-xl">
                      {ex.hanzi}
                    </span>{' '}
                    <span className="font-semibold text-blossom-700">{ex.pinyin}</span> · {ex.meaningVi}
                    <AudioButton text={ex.hanzi} label={ex.hanzi} className="ml-2 align-middle" />
                  </p>
                )}
              </Card>
            </li>
          )
        })}
      </ul>
      <Card padding="sm">
        <p className="text-sm">
          <span className="font-semibold">Biến điệu: </span>
          {pinyinData.toneSandhi.rules.map((r) => r.ruleVi).join(' ')}{' '}
          <Link to={paths.lesson('s0-u5-l1')} className="font-semibold text-blossom-700 underline underline-offset-4">
            Học bài Biến điệu
          </Link>
        </p>
      </Card>
      <p className="text-xs text-ink-muted">Nguồn: {formatSource('REF-T p.1–2')}</p>
    </div>
  )
}

function RulesTab() {
  const cards = resolveCards({ kind: 'spellingRules', ids: pinyinData.spellingRules.map((r) => r.id) })
  return (
    <ul className="flex flex-col gap-4">
      {cards.map((c) => (
        <li key={c.id}>
          <Card>
            <LessonCardView card={c} />
          </Card>
        </li>
      ))}
    </ul>
  )
}

const MODULE_ID = 'pinyin'

const PRACTICE: PracticeOption[] = [
  { id: 'tone', title: 'Nhận biết thanh điệu', body: '10 câu: nhìn âm tiết không dấu và chữ Hán, chọn thanh đúng.', build: (rng) => buildToneQuestions(10, rng) },
  { id: 'mixed', title: 'Ôn tập tổng hợp', body: '10 câu trộn từ thanh mẫu, vận mẫu, quy tắc viết, thanh điệu và biến điệu.', build: buildMixedQuestions },
  { id: 'bank-initials', title: 'Ngân hàng: Thanh mẫu', body: '10 câu trộn dạng: chọn nhóm, bật hơi, điền thanh mẫu, nối đáp án.', build: review('initials', 10) },
  { id: 'bank-finals', title: 'Ngân hàng: Vận mẫu', body: '10 câu trộn dạng: loại vận mẫu, điền vận mẫu, nối, quy tắc viết.', build: review('finals', 10) },
  { id: 'bank-tones', title: 'Ngân hàng: Thanh điệu', body: '10 câu: dấu thanh, độ cao, ví dụ mā/má/mǎ/mà, biến điệu.', build: review('tones', 10) },
  { id: 'listen-initials', title: 'Nghe và chọn thanh mẫu', body: 'Nghe chữ ví dụ, chọn thanh mẫu đầu (8 câu).', build: only('initial-listen', 8), needsAudio: true },
  { id: 'listen-tones', title: 'Nghe và chọn thanh điệu', body: 'Nghe âm tiết, chọn thanh 1–4 hoặc thanh nhẹ (10 câu).', build: only('tone-listen', 10), needsAudio: true },
]

const FLASH: Array<{ id: string; title: string; body: string; items: () => FlashItem[] }> = [
  {
    id: 'initials',
    title: 'Ví dụ thanh mẫu',
    body: '21 chữ ví dụ — mỗi thẻ một thanh mẫu.',
    items: () =>
      pinyinData.initials.flatMap((i) =>
        usableExamples([i.example]).map((e) => ({ id: `i-${i.symbol}`, front: e.hanzi, pinyin: e.pinyin ?? '', meaningVi: e.meaningVi ?? '', note: `Thanh mẫu ${i.symbol}` })),
      ),
  },
  {
    id: 'spelling',
    title: 'Ví dụ quy tắc viết',
    body: 'y, w, ü/yu, viết tắt iu, ui.',
    items: () =>
      pinyinData.spellingRules.flatMap((r) =>
        usableExamples(r.examples)
          .filter((e) => e.meaningVi)
          .map((e) => ({ id: `${r.id}-${e.hanzi}`, front: e.hanzi, pinyin: e.pinyin ?? '', meaningVi: e.meaningVi ?? '' })),
      ),
  },
]

function FlashcardTab() {
  const [deck, setDeck] = useState<(typeof FLASH)[number] | null>(null)
  const items = useMemo(() => deck?.items() ?? [], [deck])
  if (deck) return <Flashcards moduleId={MODULE_ID} items={items} onExit={() => setDeck(null)} />
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {FLASH.map((d) => (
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

export function PinyinStudioPage() {
  usePageTitle('Pinyin Studio')
  return (
    <div className="flex flex-col gap-6">
      <Link to={paths.learn} className="inline-flex w-fit items-center gap-1.5 rounded-full px-1 text-sm font-semibold text-ink-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Học tập
      </Link>
      <PageHeader
        eyebrow="Học tập"
        title="Pinyin Studio"
        description="Thanh mẫu, vận mẫu, thanh điệu và quy tắc viết Pinyin — học theo bài, tra cứu nhanh, lật flashcard và luyện tập."
        actions={
          <ButtonLink to={paths.lesson('s0-u2-l1')} size="sm">
            Bắt đầu từ bài đầu tiên
          </ButtonLink>
        }
        aside={<ModuleProgress moduleId={MODULE_ID} unitIds={PINYIN_UNITS} />}
      />
      <SpeechSupportNotice />
      <RelatedGames moduleId="pinyin" />
      <StudioTabs tabs={TABS} label="Pinyin Studio">
        {(tab) => (
          <>
            {tab === 'bai-hoc' && <LessonsTab />}
            {tab === 'thanh-mau' && <InitialsTab />}
            {tab === 'van-mau' && <FinalsTab />}
            {tab === 'thanh-dieu' && <TonesTab />}
            {tab === 'quy-tac' && <RulesTab />}
            {tab === 'flashcard' && <FlashcardTab />}
            {tab === 'luyen-tap' && <PracticeMenu moduleId={MODULE_ID} options={PRACTICE} icon={Spline} />}
          </>
        )}
      </StudioTabs>
    </div>
  )
}
