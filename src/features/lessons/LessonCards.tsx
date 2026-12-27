import { BookOpenText } from 'lucide-react'
import { Tag } from '@/components/ui/StatusBadge'
import { hanziData } from '@/data/content/foundations'
import { BasicStrokeDetail } from '@/features/hanzi/BasicStrokeDetail'
import { RadicalMnemonic } from '@/features/hanzi/RadicalMnemonic'
import { NumberIntroCard } from '@/features/numbers/NumberIntroCard'
import { AudioButton } from '@/features/practice/AudioButton'
import { cn } from '@/utils/cn'
import { Py } from '@/features/pinyin-toggle/PinyinToggle'
import { formatSource, type CardExample, type DialogueCard, type ItemCard, type LessonCard, type RuleCard, type TableCard } from './content'

/** Draws a tone contour on the 5-level pitch scale used by the tone reference (e.g. "214"). */
export function ToneContour({ contour, className }: { contour: string; className?: string }) {
  const levels = contour.split('').map(Number)
  const w = 120
  const h = 80
  const y = (lv: number) => h - 8 - ((lv - 1) / 4) * (h - 16)
  const x = (i: number) => 14 + (i * (w - 28)) / Math.max(1, levels.length - 1)
  const points = levels.length === 1 ? [`14,${y(levels[0] ?? 1)}`, `${w - 14},${y(levels[0] ?? 1)}`] : levels.map((lv, i) => `${x(i)},${y(lv)}`)
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={cn('h-20 w-32', className)} role="img" aria-label={`Đường nét cao độ ${levels.join('-')}`}>
      {[1, 2, 3, 4, 5].map((lv) => (
        <g key={lv}>
          <line x1="12" x2={w - 6} y1={y(lv)} y2={y(lv)} stroke="var(--color-line)" strokeWidth="1" />
          <text x="2" y={y(lv) + 3} fontSize="8" fill="var(--color-ink-muted)">
            {lv}
          </text>
        </g>
      ))}
      <polyline points={points.join(' ')} fill="none" stroke="var(--color-blossom-600)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

const HAN = /\p{Script=Han}/u

function Examples({ examples, heading = true }: { examples: CardExample[]; heading?: boolean }) {
  if (examples.length === 0) return null
  return (
    <div className={heading ? 'mt-4' : undefined}>
      {heading && <p className="text-xs font-semibold tracking-wide text-ink-muted">Ví dụ</p>}
      <ul className="mt-2 grid gap-2 sm:grid-cols-2">
        {examples.map((e, i) => {
          const long = [...e.hanzi].length > 6
          return (
          <li key={`${e.hanzi}-${i}`} className={cn('flex items-baseline gap-3 rounded-2xl bg-cream px-4 py-3 ring-1 ring-line', long && 'flex-wrap sm:col-span-2')}>
            <span className={long ? 'min-w-0 basis-full sm:basis-auto' : 'shrink-0'}>
              <span lang="zh-CN" className={cn('block font-hanzi text-ink', long ? 'text-xl' : 'text-2xl')}>
                {e.hanzi}
              </span>
              {e.pinyin && HAN.test(e.hanzi) && <Py>{e.pinyin}</Py>}
            </span>
            <span className="min-w-0">
              {e.pinyin && !HAN.test(e.hanzi) && <span className="block font-semibold text-blossom-700">{e.pinyin}</span>}
              {e.meaningVi && <span className="block text-sm text-ink-muted">{e.meaningVi}</span>}
              {e.note && <span className="block text-xs text-ink-muted">{e.note}</span>}
              {!e.pinyin && <span className="block text-xs italic text-ink-muted">Nguồn chưa ghi Pinyin</span>}
            </span>
            {HAN.test(e.hanzi) && <AudioButton text={e.hanzi} label={e.hanzi} className="ml-auto self-center" />}
          </li>
          )
        })}
      </ul>
    </div>
  )
}

function Sources({ sources }: { sources: string[] }) {
  if (sources.length === 0) return null
  return (
    <p className="mt-5 flex items-start gap-1.5 text-xs text-ink-muted">
      <BookOpenText className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
      <span>Nguồn: {[...new Set(sources.map(formatSource))].join(' · ')}</span>
    </p>
  )
}

function Item({ card }: { card: ItemCard }) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-5">
        <span
          lang={card.bigLang === 'zh' ? 'zh-CN' : undefined}
          className={cn(
            'flex min-h-24 min-w-24 flex-col items-center justify-center rounded-3xl bg-blossom-100 px-5 text-blossom-700 ring-1 ring-blossom-200',
            card.bigLang === 'zh' ? 'font-hanzi text-6xl' : 'font-display text-6xl font-black',
          )}
        >
          <span className="block">{card.big}</span>
          {card.pinyin && <Py className="pb-2 text-center font-sans text-xl">{card.pinyin}</Py>}
        </span>
        <div className="min-w-0">
          {card.subtitle && <p className="font-display text-xl font-extrabold text-ink">{card.subtitle}</p>}
          {card.chips.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {card.chips.map((c) => (
                <Tag key={c} className="bg-lilac-100 text-lilac-700">
                  {c}
                </Tag>
              ))}
            </div>
          )}
        </div>
        {card.contour && <ToneContour contour={card.contour} className="ml-auto" />}
      </div>
      <dl className="mt-5 grid gap-3">
        {card.details.map((d) => (
          <div key={d.label} className="rounded-2xl bg-surface px-4 py-3 ring-1 ring-line">
            <dt className="text-xs font-semibold text-ink-muted">{d.label}</dt>
            <dd className="mt-0.5 text-[15px] leading-relaxed text-ink">{d.value}</dd>
          </div>
        ))}
      </dl>
      <Examples examples={card.examples} />
      <Sources sources={card.sources} />
    </div>
  )
}

function Rule({ card }: { card: RuleCard }) {
  return (
    <div>
      <p className="text-sm font-semibold text-blossom-700">{card.title}</p>
      {card.body && (
        <div className="mt-2 space-y-1 text-lg leading-relaxed text-ink">
          {card.body.split('\n').map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      )}
      {card.image && (
        <img
          src={`${import.meta.env.BASE_URL}${card.image.src}`}
          alt={card.image.alt}
          loading="lazy"
          decoding="async"
          className="mt-3 h-auto w-full max-w-xl rounded-xl border border-line bg-white"
        />
      )}
      <Examples examples={card.examples} />
      <Sources sources={card.sources} />
    </div>
  )
}

function Table({ card }: { card: TableCard }) {
  return (
    <div>
      <p className="font-display text-xl font-extrabold text-ink">{card.title}</p>
      <div className="mt-4 overflow-x-auto rounded-2xl ring-1 ring-line">
        <table className="w-full min-w-[18rem] text-left text-sm">
          <thead className="bg-blossom-50 text-xs font-semibold text-ink-muted">
            <tr>
              {card.columns.map((c) => (
                <th key={c} scope="col" className="px-3 py-2">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {card.rows.map((row, r) => (
              <tr key={r} className="border-t border-line bg-surface">
                {row.map((cell, c) => (
                  <td key={c} lang={card.zhColumns.includes(c) ? 'zh-CN' : undefined} className={cn('px-3 py-2 align-top', card.zhColumns.includes(c) && 'font-hanzi text-lg')}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Sources sources={card.sources} />
    </div>
  )
}

/** The textbook's own recording of a whole text (public/audio/…); loaded only when played. */
function TextRecording({ src, title }: { src: string; title: string }) {
  return (
    <div className="mt-3 rounded-2xl bg-lilac-100 px-4 py-3 ring-1 ring-line">
      <p className="text-xs font-semibold text-lilac-700">File nghe của sách</p>
      <audio controls preload="none" src={`${import.meta.env.BASE_URL}${src}`} aria-label={`File nghe: ${title}`} className="mt-2 w-full">
        Trình duyệt không phát được file nghe.
      </audio>
    </div>
  )
}

function Dialogue({ card, hideMeaning = false }: { card: DialogueCard; hideMeaning?: boolean }) {
  return (
    <div>
      <p className="text-sm font-semibold text-blossom-700">{card.title}</p>
      {card.subtitle && (
        <p lang={HAN.test(card.subtitle) ? 'zh-CN' : undefined} className={cn('mt-1 text-ink-muted', HAN.test(card.subtitle) ? 'font-hanzi text-lg' : 'text-sm')}>
          {card.subtitle}
        </p>
      )}
      {card.subtitlePinyin && <Py>{card.subtitlePinyin}</Py>}
      {card.audioSrc && <TextRecording src={card.audioSrc} title={card.title} />}
      <ol className="mt-4 grid gap-2" aria-label={card.title}>
        {card.lines.map((l, i) => (
          <li key={`${l.hanzi}-${i}`} className="flex items-start gap-3 rounded-2xl bg-cream px-4 py-3 ring-1 ring-line">
            {l.speaker && (
              <span
                aria-hidden="true"
                lang={HAN.test(l.speaker) ? 'zh-CN' : undefined}
                className={cn(
                  'mt-1 grid h-7 shrink-0 place-items-center rounded-full bg-lilac-100 font-bold text-lilac-700',
                  l.speaker.length > 1 ? 'min-w-7 px-2 font-hanzi text-sm' : 'w-7 text-xs',
                )}
              >
                {l.speaker}
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span lang="zh-CN" className="block font-hanzi text-xl leading-relaxed text-ink">
                {l.speaker && <span className="sr-only">{l.speaker}: </span>}
                {l.hanzi}
              </span>
              <Py>{l.pinyin}</Py>
              {l.meaningVi && !hideMeaning && <span className="block text-sm text-ink-muted">{l.meaningVi}</span>}
              {l.note && <span className="block text-xs italic text-ink-muted">{l.note}</span>}
            </span>
            <AudioButton text={l.hanzi} label={l.hanzi} className="shrink-0 self-center" />
          </li>
        ))}
      </ol>
      {card.footnote && <p className="mt-3 whitespace-pre-line text-xs italic text-ink-muted">{card.footnote}</p>}
      {card.words.length > 0 && (
        <>
          <p className="mt-5 text-xs font-semibold tracking-wide text-ink-muted">Từ mới</p>
          <Examples examples={card.words} heading={false} />
        </>
      )}
      <Sources sources={card.sources} />
    </div>
  )
}

/** `hideMeaning`: dialogues without the Vietnamese translation (reading practice). */
export function LessonCardView({ card, hideMeaning = false }: { card: LessonCard; hideMeaning?: boolean }) {
  const visual = card.kind === 'item' ? card.visual : undefined
  if (visual?.kind === 'basic-stroke') {
    const stroke = hanziData.basicStrokes.find((s) => s.id === visual.id)
    if (stroke) return <BasicStrokeDetail stroke={stroke} />
  }
  if (visual?.kind === 'number') return <NumberIntroCard value={visual.value} />
  if (visual?.kind === 'radical' && card.kind === 'item') {
    const radical = hanziData.radicalsLevel1.find((r) => r.radical === visual.radical)
    return (
      <div className="flex flex-col gap-5">
        {radical && <RadicalMnemonic radical={radical} withWriting={false} />}
        <Item card={card} />
      </div>
    )
  }
  if (card.kind === 'item') return <Item card={card} />
  if (card.kind === 'rule') return <Rule card={card} />
  if (card.kind === 'dialogue') return <Dialogue card={card} hideMeaning={hideMeaning} />
  return <Table card={card} />
}
