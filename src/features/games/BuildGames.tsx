import { useMemo, useState } from 'react'
import { Check, Search, Undo2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ProgressBar } from '@/components/ui/Progress'
import { createRng, shuffle } from '@/features/lessons/quiz'
import { AudioButton } from '@/features/practice/AudioButton'
import { useLearnerData } from '@/hooks/useLearnerData'
import { cn } from '@/utils/cn'
import { toneLabel } from '@/utils/pinyin'
import { GameResult, GameShell } from './GameKit'
import { ConvoPicker } from './ConvoPicker'
import { Py } from '@/features/pinyin-toggle/PinyinToggle'
import { convoSentenceItems, detectiveCases, noteFor, pinyinLabRounds, sentenceItems, shuffledTiles, type ConvoFilter, type DetectiveCase, type LabRound, type SentenceItem } from './gameData'
import { GAMES_MODULE_ID, nowMs } from './gameUtils'

const tile = (active: boolean, state?: 'ok' | 'bad') =>
  cn(
    'min-w-12 rounded-2xl px-3 py-2 text-lg font-semibold ring-1 transition disabled:cursor-default disabled:opacity-60',
    state === 'ok' ? 'bg-mint-100 text-mint-700 ring-mint-200' : state === 'bad' ? 'bg-blossom-100 ring-blossom-300' : active ? 'bg-blossom-600 text-white ring-blossom-600' : 'bg-surface ring-line hover:ring-blossom-300',
  )

function useRunRecorder() {
  const { recordPractice } = useLearnerData()
  return (correct: number, total: number) => recordPractice(GAMES_MODULE_ID, { correct, total })
}

// ---------- Pinyin Lab ----------
function LabRoundView({ round, onDone }: { round: LabRound; onDone: (ok: boolean) => void }) {
  const [initial, setInitial] = useState<string | null>(null)
  const [final, setFinal] = useState<string | null>(null)
  const [checked, setChecked] = useState<boolean | null>(null)
  const ok = checked === true
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <span lang="zh-CN" className="font-hanzi text-5xl">
          {round.char.hanzi}
        </span>
        <span>
          <span className="block">{round.char.meanings[0]}</span>
          <span className="block text-sm text-ink-muted">{toneLabel(round.char.tone)} — hãy ghép phần âm (không dấu)</span>
        </span>
        <AudioButton text={round.char.hanzi} label={round.char.hanzi} />
      </div>
      <p aria-live="polite" className="font-display text-3xl font-black text-blossom-700">
        {initial ?? '_'} + {final ?? '_'}
      </p>
      <div role="group" aria-label="Thanh mẫu" className="flex flex-wrap gap-2">
        {round.initialOptions.map((x) => (
          <button key={x} type="button" disabled={checked !== null} aria-pressed={initial === x} onClick={() => setInitial(x)} className={tile(initial === x)}>
            {x}
          </button>
        ))}
      </div>
      <div role="group" aria-label="Vận mẫu" className="flex flex-wrap gap-2">
        {round.finalOptions.map((x) => (
          <button key={x} type="button" disabled={checked !== null} aria-pressed={final === x} onClick={() => setFinal(x)} className={tile(final === x)}>
            {x}
          </button>
        ))}
      </div>
      {checked !== null && (
        <p role="status" className={cn('rounded-2xl p-3 text-sm', ok ? 'bg-mint-100' : 'bg-blossom-100')}>
          {ok ? 'Chính xác! ' : 'Chưa đúng. '}
          {round.char.hanzi} = {round.initial} + {round.final} → <span className="font-semibold">{round.char.pinyin}</span>
        </p>
      )}
      <div className="flex justify-end">
        {checked === null ? (
          <Button disabled={!initial || !final} onClick={() => setChecked(initial === round.initial && final === round.final)}>
            <Check className="size-4" aria-hidden="true" />
            Kiểm tra
          </Button>
        ) : (
          <Button onClick={() => onDone(ok)}>Tiếp tục</Button>
        )}
      </div>
    </div>
  )
}

export function PinyinLab() {
  const record = useRunRecorder()
  const [seed, setSeed] = useState(nowMs)
  const rounds = useMemo(() => pinyinLabRounds(8, createRng(seed)), [seed])
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const round = rounds[index]
  const replay = () => {
    setSeed(nowMs())
    setIndex(0)
    setScore(0)
  }
  return (
    <GameShell title="Pinyin Lab" description="Ghép thanh mẫu + vận mẫu thành âm tiết của chữ đã học. Chỉ dùng âm tiết có trong tài liệu và tách được đúng theo bảng thanh mẫu, vận mẫu." speech>
      {round ? (
        <Card>
          <p className="mb-2 text-right text-xs font-semibold text-ink-muted">
            Âm tiết {index + 1}/{rounds.length} · đúng {score}
          </p>
          <ProgressBar value={(index / rounds.length) * 100} label="Tiến trình Pinyin Lab" className="mb-5" />
          <LabRoundView
            key={round.char.hanzi}
            round={round}
            onDone={(ok) => {
              const s = score + (ok ? 1 : 0)
              setScore(s)
              if (index === rounds.length - 1) record(s, rounds.length)
              setIndex((i) => i + 1)
            }}
          />
        </Card>
      ) : (
        <GameResult correct={score} total={rounds.length} onReplay={replay} />
      )}
    </GameShell>
  )
}

// ---------- Sentence Builder ----------
function SentenceRound({ item, seed, onDone }: { item: SentenceItem; seed: number; onDone: (ok: boolean) => void }) {
  const tiles = useMemo(() => shuffledTiles(item, createRng(seed)), [item, seed])
  const [picked, setPicked] = useState<number[]>([])
  const [checked, setChecked] = useState<boolean | null>(null)
  const built = picked.map((i) => tiles[i]).join('')
  return (
    <div className="flex flex-col gap-4">
      <p className="text-lg">
        Xếp thành câu: <span className="font-semibold">“{item.vi}”</span>
      </p>
      <p lang="zh-CN" aria-live="polite" className="min-h-14 rounded-2xl bg-cream px-4 py-3 font-hanzi text-2xl ring-1 ring-line">
        {built || <span className="text-base text-ink-muted">Chạm vào các thẻ theo đúng thứ tự</span>}
        {checked !== null && item.punct}
      </p>
      <div role="group" aria-label="Thẻ từ" className="flex flex-wrap gap-2">
        {tiles.map((t, i) => (
          <button key={i} type="button" aria-label={t} disabled={picked.includes(i) || checked !== null} onClick={() => setPicked((p) => [...p, i])} className={cn(tile(false), 'flex flex-col items-center')}>
            <span lang="zh-CN" className="font-hanzi text-2xl">
              {t}
            </span>
            {noteFor(t)?.pinyin && <Py className="text-xs">{noteFor(t)?.pinyin}</Py>}
          </button>
        ))}
      </div>
      {checked !== null && (
        <div role="status" className={cn('rounded-2xl p-3 text-sm', checked ? 'bg-mint-100' : 'bg-blossom-100')}>
          <p className="font-semibold">{checked ? 'Chính xác!' : 'Chưa đúng. Câu đúng:'}</p>
          <p lang="zh-CN" className="font-hanzi text-xl">
            {item.zh}
          </p>
          <Py className="font-normal text-ink">{item.pinyin}</Py>
          {item.note && <p className="mt-1 text-ink-muted">Mẫu câu: {item.note}</p>}
          <AudioButton text={item.zh} label={item.zh} className="mt-2" />
        </div>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        {checked === null ? (
          <>
            <Button variant="ghost" disabled={picked.length === 0} onClick={() => setPicked((p) => p.slice(0, -1))}>
              <Undo2 className="size-4" aria-hidden="true" />
              Bỏ thẻ cuối
            </Button>
            <Button disabled={picked.length !== tiles.length} onClick={() => setChecked(built === item.tokens.join(''))}>
              <Check className="size-4" aria-hidden="true" />
              Kiểm tra
            </Button>
          </>
        ) : (
          <Button onClick={() => onDone(checked)}>Tiếp tục</Button>
        )}
      </div>
    </div>
  )
}

export function SentenceBuilder() {
  const record = useRunRecorder()
  const [seed, setSeed] = useState(nowMs)
  const [source, setSource] = useState<'lessons' | 'convo' | null>(null)
  const [filter, setFilter] = useState<ConvoFilter>({ topic: 'all', maxLevel: 1 })
  const order = useMemo(() => shuffle(source === 'convo' ? convoSentenceItems(filter) : sentenceItems, createRng(seed)).slice(0, 6), [seed, source, filter])
  const [index, setIndex] = useState(0)
  const [score, setScore] = useState(0)
  const item = order[index]
  const start = (s: 'lessons' | 'convo') => {
    setSource(s)
    setSeed(nowMs())
    setIndex(0)
    setScore(0)
  }
  return (
    <GameShell title="Sentence Builder" description="Sắp xếp các thẻ từ thành câu đúng, kèm Pinyin, bản dịch và mẫu câu (nếu tài liệu có). Câu lấy từ nguồn đã đối chiếu." speech>
      {source === null ? (
        <Card className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <p className="font-display text-lg font-extrabold">Câu đã học trong bài</p>
            <p className="text-sm text-ink-muted">Chào hỏi U10, hỏi tuổi, ngày sinh, số lượng ({sentenceItems.length} câu).</p>
            <Button className="w-fit" onClick={() => start('lessons')}>
              Chơi với câu đã học
            </Button>
          </div>
          <div className="flex flex-col gap-3 border-t border-line pt-4">
            <p className="font-display text-lg font-extrabold">Câu giao tiếp theo chủ đề</p>
            <ConvoPicker value={filter} onChange={setFilter} />
            <Button className="w-fit" variant="secondary" disabled={convoSentenceItems(filter).length < 1} onClick={() => start('convo')}>
              Chơi với câu giao tiếp ({convoSentenceItems(filter).length} câu)
            </Button>
          </div>
        </Card>
      ) : item ? (
        <Card>
          <p className="mb-2 text-right text-xs font-semibold text-ink-muted">
            Câu {index + 1}/{order.length} · đúng {score}
          </p>
          <ProgressBar value={(index / order.length) * 100} label="Tiến trình Sentence Builder" className="mb-5" />
          <SentenceRound
            key={item.id}
            item={item}
            seed={seed + index}
            onDone={(ok) => {
              const s = score + (ok ? 1 : 0)
              setScore(s)
              if (index === order.length - 1) record(s, order.length)
              setIndex((i) => i + 1)
            }}
          />
        </Card>
      ) : (
        <GameResult
          correct={score}
          total={order.length}
          onReplay={() => {
            setSeed(nowMs())
            setIndex(0)
            setScore(0)
          }}
          onMenu={() => setSource(null)}
        />
      )}
    </GameShell>
  )
}

// ---------- Detective Bloom ----------
const POINTS = [3, 2, 1]

function CaseView({ c, number, onDone }: { c: DetectiveCase; number: number; onDone: (points: number) => void }) {
  const [clues, setClues] = useState(1)
  const [wrong, setWrong] = useState<string[]>([])
  const [solved, setSolved] = useState(false)
  const clueList = [`Chữ có bộ ${c.radical} (${c.radicalMeaning}).`, `Nghĩa của chữ: “${c.meaningVi}”.`, `Pinyin: ${c.pinyin}.`]
  const points = solved ? (POINTS[clues - 1] ?? 1) : 0
  return (
    <div className="flex flex-col gap-4">
      <p className="text-lg">
        <span className="font-semibold">Vụ án #{number}:</span> Tiểu Ái làm thất lạc một chữ Hán. Đọc manh mối và tìm ra chữ đó!
      </p>
      <ol className="flex flex-col gap-2" aria-label="Manh mối">
        {clueList.slice(0, clues).map((t, i) => (
          <li key={i} className="flex items-start gap-2 rounded-2xl bg-cream px-4 py-2 ring-1 ring-line">
            <Search className="mt-0.5 size-4 shrink-0 text-blossom-600" aria-hidden="true" />
            <span>
              Manh mối {i + 1}: {t}
            </span>
          </li>
        ))}
      </ol>
      <div role="group" aria-label="Nghi phạm" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {c.options.map((o) => (
          <button
            key={o}
            type="button"
            lang="zh-CN"
            disabled={solved || wrong.includes(o)}
            onClick={() => {
              if (o === c.answer) return setSolved(true)
              setWrong((w) => [...w, o])
              setClues((n) => Math.min(3, n + 1))
            }}
            className={cn(tile(false, solved && o === c.answer ? 'ok' : wrong.includes(o) ? 'bad' : undefined), 'py-4 font-hanzi text-4xl')}
          >
            {o}
          </button>
        ))}
      </div>
      {solved ? (
        <div role="status" className="rounded-2xl bg-mint-100 p-3 text-sm">
          Phá án! {c.answer} ({c.pinyin}) — {c.meaningVi}. +{points} điểm.
        </div>
      ) : (
        <Button variant="ghost" className="w-fit" disabled={clues >= 3} onClick={() => setClues((n) => n + 1)}>
          Xem thêm manh mối
        </Button>
      )}
      {solved && (
        <div className="flex justify-end">
          <Button onClick={() => onDone(points)}>Vụ tiếp theo</Button>
        </div>
      )}
    </div>
  )
}

export function DetectiveBloom() {
  const record = useRunRecorder()
  const [seed, setSeed] = useState(nowMs)
  const cases = useMemo(() => detectiveCases(5, createRng(seed)), [seed])
  const [index, setIndex] = useState(0)
  const [points, setPoints] = useState(0)
  const c = cases[index]
  const max = cases.length * POINTS[0]!
  return (
    <GameShell title="Detective Bloom" description="Giải đố tìm chữ: đọc manh mối (bộ thủ, nghĩa, Pinyin) để tìm đúng chữ. Càng ít manh mối, càng nhiều điểm. Chữ và manh mối lấy từ thẻ bộ thủ của tài liệu.">
      {c ? (
        <Card>
          <p className="mb-2 text-right text-xs font-semibold text-ink-muted">
            Vụ {index + 1}/{cases.length} · {points} điểm
          </p>
          <ProgressBar value={(index / cases.length) * 100} label="Tiến trình Detective Bloom" className="mb-5" />
          <CaseView
            key={c.id}
            c={c}
            number={index + 1}
            onDone={(p) => {
              const total = points + p
              setPoints(total)
              if (index === cases.length - 1) record(total, max)
              setIndex((i) => i + 1)
            }}
          />
        </Card>
      ) : (
        <GameResult
          correct={points}
          total={max}
          extra={<p className="text-sm text-ink-muted">Điểm: 3 nếu phá án với 1 manh mối, 2 với 2 manh mối, 1 với 3 manh mối.</p>}
          onReplay={() => {
            setSeed(nowMs())
            setIndex(0)
            setPoints(0)
          }}
        />
      )}
    </GameShell>
  )
}
