import { useCallback, useMemo, useRef, useState } from 'react'
import { ArrowLeft, AudioLines, BookOpenCheck, Eye, EyeOff, LifeBuoy, ListChecks, MessagesSquare, Square } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { paths } from '@/app/navigation'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Notice } from '@/components/ui/Notice'
import { findSituation, situationDialogues, situationLines, SURVIVAL_SITUATIONS, type SurvivalLine, type SurvivalSituation } from '@/data/content/survival'
import { useSpeechInput } from '@/features/conversation/useSpeechInput'
import { PinyinToggle, Py } from '@/features/pinyin-toggle/PinyinToggle'
import { AudioButton } from '@/features/practice/AudioButton'
import { PracticeMenu } from '@/features/practice/PracticeRun'
import { SpeechSupportNotice } from '@/features/practice/SpeechSettings'
import { SkillPage } from '@/features/skills/SkillPage'
import { cn } from '@/utils/cn'
import { scoreHan, scoreLabel, type CharScore } from '@/utils/textMatch'
import { survivalPractice } from './survivalPractice'

export const SURVIVAL_MODULE_ID = 'survival'
type Tab = 'phrases' | 'dialogues' | 'practice'

/** Tiếng Trung sinh tồn: everyday situations with key sentences, short dialogues and scored practice. */
export function SurvivalPage() {
  const [params, setParams] = useSearchParams()
  const situation = findSituation(params.get('tinh-huong'))
  return (
    <SkillPage
      title="Tiếng Trung sinh tồn"
      description="Những câu cần dùng ngay trong đời sống: chào hỏi, cảm ơn, xin lỗi, hỏi đường, mua sắm, gọi món, nhờ giúp đỡ… Mọi câu lấy nguyên văn từ Giáo trình chuẩn HSK 1–2 và sách «3000 câu giao tiếp tiếng Trung thường ngày»."
    >
      <SpeechSupportNotice />
      {situation ? (
        <SituationView
          key={situation.id}
          situation={situation}
          onBack={() => {
            setParams({}, { replace: true })
            window.scrollTo?.({ top: 0 })
          }}
        />
      ) : (
        <SituationList
          onPick={(id) => {
            setParams({ 'tinh-huong': id })
            window.scrollTo?.({ top: 0 })
          }}
        />
      )}
    </SkillPage>
  )
}

function SituationList({ onPick }: { onPick: (id: string) => void }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-label="Tình huống">
      {SURVIVAL_SITUATIONS.map((s, i) => (
        <li key={s.id}>
          <button
            type="button"
            onClick={() => onPick(s.id)}
            className="flex h-full w-full flex-col items-start gap-2 rounded-3xl bg-surface p-5 text-left shadow-soft ring-1 ring-line/70 transition hover:-translate-y-0.5 hover:shadow-lift focus-visible:ring-2 focus-visible:ring-blossom-400 focus-visible:outline-none"
          >
            <span className="grid size-10 place-items-center rounded-2xl bg-sky-100 font-display font-extrabold text-sky-700">{i + 1}</span>
            <span className="font-display text-lg font-extrabold">{s.titleVi}</span>
            <span className="text-sm text-ink-muted">{s.goalVi}</span>
            <span className="mt-auto text-xs font-semibold text-ink-muted">
              {s.phrases.length} câu · {s.dialogues.length} hội thoại
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

function SituationView({ situation, onBack }: { situation: SurvivalSituation; onBack: () => void }) {
  const lines = useMemo(() => situationLines(situation), [situation])
  const dialogues = useMemo(() => situationDialogues(situation), [situation])
  const options = useMemo(() => survivalPractice(situation), [situation])
  const [tab, setTab] = useState<Tab>('phrases')
  const [hideMeaning, setHideMeaning] = useState(false)
  const tabs: Array<{ id: Tab; label: string; icon: typeof LifeBuoy }> = [
    { id: 'phrases', label: 'Câu cần nhớ', icon: LifeBuoy },
    { id: 'dialogues', label: 'Hội thoại', icon: MessagesSquare },
    { id: 'practice', label: 'Luyện tập', icon: ListChecks },
  ]
  return (
    <>
      <Card className="flex flex-col gap-4">
        <button type="button" onClick={onBack} className="inline-flex w-fit items-center gap-1.5 rounded-full px-1 text-sm font-semibold text-ink-muted hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Tất cả tình huống
        </button>
        <div>
          <h2 className="font-display text-2xl font-extrabold">{situation.titleVi}</h2>
          <p className="mt-1 text-sm text-ink-muted">{situation.goalVi}</p>
        </div>
        <div role="tablist" aria-label="Phần học" className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold ring-1 transition focus-visible:ring-2 focus-visible:ring-blossom-400 focus-visible:outline-none',
                tab === t.id ? 'bg-blossom-600 text-white ring-blossom-600' : 'bg-surface text-ink ring-line hover:bg-blossom-50',
              )}
            >
              <t.icon className="size-4" aria-hidden="true" />
              {t.label}
            </button>
          ))}
        </div>
        {tab !== 'practice' && (
          <div className="flex flex-wrap items-center gap-2">
            <PinyinToggle />
            <Button size="sm" variant="secondary" aria-pressed={hideMeaning} onClick={() => setHideMeaning((h) => !h)}>
              {hideMeaning ? <Eye className="size-4" aria-hidden="true" /> : <EyeOff className="size-4" aria-hidden="true" />}
              {hideMeaning ? 'Hiện nghĩa' : 'Ẩn nghĩa'}
            </Button>
          </div>
        )}
      </Card>

      {tab === 'phrases' && <Phrases lines={lines} hideMeaning={hideMeaning} />}
      {tab === 'dialogues' &&
        dialogues.map((d) => (
          <Card key={d.ref} className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-blossom-700">{d.title}</h3>
              <AudioButton text={d.lines.map((l) => l.zh).join('')} label={`cả đoạn ${d.title}`} />
            </div>
            <ol className="grid gap-2">
              {d.lines.map((l, i) => (
                <li key={i} className="flex items-start gap-3 rounded-2xl bg-cream px-4 py-3 ring-1 ring-line">
                  {l.speaker && <span className="grid size-7 shrink-0 place-items-center rounded-full bg-blossom-100 text-xs font-bold text-blossom-700">{l.speaker}</span>}
                  <div className="min-w-0 flex-1">
                    <p lang="zh-CN" className="font-hanzi text-xl">
                      {l.zh}
                    </p>
                    <Py>{l.pinyin}</Py>
                    {!hideMeaning && <p className="text-sm text-ink-muted">{l.vi}</p>}
                  </div>
                  <AudioButton text={l.zh} label={l.zh} />
                </li>
              ))}
            </ol>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
              <span>
                Nguồn: {d.source}
                {d.lines.some((l) => l.viSource) && ' · Một số câu đã chỉnh bản dịch cho tự nhiên (giữ nguyên chữ Hán và Pinyin).'}
              </span>
              <ButtonLink size="sm" variant="ghost" to={paths.lesson(`s${d.book}-u${d.lesson}-l2`)}>
                <BookOpenCheck className="size-4" aria-hidden="true" />
                Mở bài học
              </ButtonLink>
            </div>
          </Card>
        ))}
      {tab === 'practice' && (
        <Card>
          <PracticeMenu moduleId={SURVIVAL_MODULE_ID} options={options} icon={ListChecks} />
        </Card>
      )}
    </>
  )
}

/** Key sentences: listen, then say it and get a score from the browser's speech recognition. */
function Phrases({ lines, hideMeaning }: { lines: SurvivalLine[]; hideMeaning: boolean }) {
  const [active, setActive] = useState<string | null>(null)
  const [results, setResults] = useState<Record<string, CharScore>>({})
  const activeRef = useRef<{ ref: string; zh: string } | null>(null)
  const onHeard = useCallback((_: string, alternatives: string[]) => {
    const a = activeRef.current
    if (!a) return
    const r = scoreHan(a.zh, alternatives)
    setResults((s) => ({ ...s, [a.ref]: r }))
  }, [])
  const asr = useSpeechInput(onHeard, 5)
  return (
    <>
      <Notice title="Chấm điểm khi nói">
        Bấm «Nói» rồi đọc to câu đó: trình duyệt nhận dạng giọng nói và app so từng chữ với câu mẫu (0–100, không chấm riêng thanh điệu). Chrome/Edge gửi giọng nói tới máy chủ nhận dạng của Google/Microsoft; Bloomingo không nhận hay lưu.
        {!asr.supported && ' Trình duyệt này không có nhận dạng giọng nói — hãy dùng Chrome, Edge hoặc Safari để chấm điểm.'}
      </Notice>
      {asr.error && (
        <p role="alert" className="text-sm text-ink-muted">
          {asr.error}
        </p>
      )}
      <ol className="grid gap-3" aria-label="Câu cần nhớ">
        {lines.map((l) => {
          const r = results[l.ref]
          const listening = asr.listening && active === l.ref
          return (
            <Card as="li" key={l.ref} padding="sm" className="flex flex-col gap-2">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p lang="zh-CN" className="font-hanzi text-2xl">
                    {r
                      ? r.marks.map((m, k) => (
                          <span key={k} className={m.ok ? 'text-mint-700' : 'text-[#B5434F] underline decoration-wavy'}>
                            {m.char}
                          </span>
                        ))
                      : l.zh}
                  </p>
                  <Py>{l.pinyin}</Py>
                  {!hideMeaning && <p className="text-sm text-ink-muted">{l.vi}</p>}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <AudioButton text={l.zh} label={l.zh} />
                  {listening ? (
                    <Button size="sm" variant="danger" onClick={asr.stop}>
                      <Square className="size-4" aria-hidden="true" />
                      Hủy
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="soft"
                      disabled={!asr.supported || asr.listening}
                      aria-label={`Nói để chấm điểm: ${l.zh}`}
                      onClick={() => {
                        activeRef.current = { ref: l.ref, zh: l.zh }
                        setActive(l.ref)
                        asr.start()
                      }}
                    >
                      <AudioLines className="size-4" aria-hidden="true" />
                      Nói
                    </Button>
                  )}
                </div>
              </div>
              {listening && (
                <p role="status" className="text-sm text-ink-muted">
                  Đang nghe — đọc to câu trên.
                </p>
              )}
              {r && (
                <p className="text-sm" aria-live="polite">
                  <span className="font-display text-lg font-extrabold">{r.score}</span>/100 · {scoreLabel(r.score)} · Máy nghe được: <span lang="zh-CN" className="font-hanzi">{r.heard || '(không có)'}</span>
                </p>
              )}
              <p className="text-xs text-ink-muted">
                Nguồn: {l.source}
                {l.viSource && !hideMeaning && <> · Bản dịch đã chỉnh cho tự nhiên; sách dịch: «{l.viSource}»</>}
              </p>
            </Card>
          )
        })}
      </ol>
      <p className="text-sm text-ink-muted">
        Muốn luyện theo cả bài khóa? Xem mục{' '}
        <Link to={paths.learnModule('speaking')} className="font-semibold text-blossom-700 underline">
          Nói
        </Link>
        .
      </p>
    </>
  )
}
