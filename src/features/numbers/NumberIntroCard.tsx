import { numbersData, pinyinData } from '@/data/content/foundations'
import { Tag } from '@/components/ui/StatusBadge'
import { formatSource } from '@/features/lessons/content'
import { StrokeBreakdown } from '@/features/hanzi/StrokeBreakdown'
import { strokeCountOf } from '@/features/hanzi/strokeOrder'
import { AudioButton } from '@/features/practice/AudioButton'
import { pronunciationGuide } from '@/features/pinyin/pronunciation'
import { toneLabel, toneOf } from '@/utils/pinyin'
import { lifeExamples } from './numbersPractice'

/** Extra rules from the references that apply to a specific number (一 tone changes, 两, 零). */
function specialRules(hanzi: string) {
  if (hanzi === '一') return pinyinData.toneSandhi.rules.filter((r) => r.id.startsWith('sandhi_yi')).map((r) => ({ text: r.ruleVi, source: r.sources[0] }))
  const id = hanzi === '二' ? 'liang_measure_word' : hanzi === '零' ? 'zeros' : null
  const r = id ? numbersData.rules.find((x) => x.id === id) : undefined
  return r ? [{ text: r.ruleVi, source: r.examples[0]?.sources[0] }] : []
}

/** One number, taught on its own: reading, meaning, pronunciation, writing and real-life use. */
export function NumberIntroCard({ value }: { value: number }) {
  const item = numbersData.items.find((n) => n.number === value)
  if (!item) return null
  const strokes = strokeCountOf(item.hanzi)
  const examples = lifeExamples(item.hanzi)
  const rules = specialRules(item.hanzi)
  return (
    <article className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-5">
        <span className="grid size-28 shrink-0 place-items-center rounded-3xl bg-gradient-to-br from-blossom-100 to-lilac-100 ring-1 ring-blossom-200">
          <span lang="zh-CN" className="font-hanzi text-7xl text-ink">
            {item.hanzi}
          </span>
        </span>
        <div className="flex flex-col gap-1">
          <p className="text-sm font-semibold text-ink-muted">Số {item.number}</p>
          <p className="font-display text-3xl font-black text-blossom-700">{item.pinyin}</p>
          <p className="text-lg">
            {item.meaningVi} · <span className="text-ink-muted">{toneLabel(toneOf(item.pinyin))}</span>
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <AudioButton text={item.hanzi} label={item.hanzi} />
            {strokes && <Tag>{strokes} nét</Tag>}
          </div>
        </div>
      </div>

      <section aria-label="Cách đọc">
        <h3 className="mb-2 font-display text-lg font-extrabold">Cách đọc</h3>
        <ul className="flex flex-col gap-1.5 text-sm">
          {pronunciationGuide(item.pinyin).map((l) => (
            <li key={l.label + l.text} className="rounded-xl bg-cream px-3 py-2 ring-1 ring-line">
              <span className="font-semibold">{l.label}:</span> {l.text}
            </li>
          ))}
          {rules.map((r) => (
            <li key={r.text} className="rounded-xl bg-lilac-100 px-3 py-2 ring-1 ring-lilac-200">
              <span className="font-semibold">Lưu ý:</span> {r.text}
            </li>
          ))}
        </ul>
      </section>

      <section aria-label="Cách viết">
        <h3 className="mb-2 font-display text-lg font-extrabold">Cách viết{strokes ? ` · ${strokes} nét` : ''}</h3>
        <StrokeBreakdown hanzi={item.hanzi} compact />
      </section>

      {examples.length > 0 && (
        <section aria-label="Dùng trong thực tế">
          <h3 className="mb-2 font-display text-lg font-extrabold">Dùng trong thực tế</h3>
          <ul className="grid gap-2 sm:grid-cols-3">
            {examples.map((e) => (
              <li key={e.hanzi} className="rounded-2xl bg-cream px-3 py-2 ring-1 ring-line">
                <span lang="zh-CN" className="block font-hanzi text-xl">
                  {e.hanzi}
                </span>
                <span className="block text-sm font-semibold text-blossom-700">{e.pinyin}</span>
                <span className="block text-sm text-ink-muted">{e.meaningVi}</span>
                <AudioButton text={e.hanzi} label={e.hanzi} className="mt-1" />
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="text-xs text-ink-muted">Nguồn: {formatSource(item.number <= 10 ? 'REF-N p.1' : 'REF-N p.1–3')}; cách đọc theo {formatSource('REF-P')} và {formatSource('REF-T')}.</p>
    </article>
  )
}
