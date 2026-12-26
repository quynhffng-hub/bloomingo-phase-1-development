import { hanziData } from '@/data/content/foundations'
import { cn } from '@/utils/cn'
import { RADICAL_ART } from './radicalArt'
import { StrokeBreakdown } from './StrokeBreakdown'
import { hasStrokeData } from './strokeOrder'

type Radical = (typeof hanziData.radicalsLevel1)[number]

/**
 * Memory picture for a radical: illustration + Hanzi/Pinyin/meaning (reference data) + a short hint
 * linking picture, meaning and the written form + how to write it + example characters.
 * The picture is a memory aid only, not the historical origin of the character.
 */
export function RadicalMnemonic({ radical, withWriting = true }: { radical: Radical; withWriting?: boolean }) {
  const art = RADICAL_ART[radical.radical]
  if (!art) return null
  return (
    <section aria-label={`Hình gợi nhớ bộ ${radical.radical}`} className="flex flex-col gap-4">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <svg viewBox="0 0 120 120" role="img" aria-label={`Hình minh họa gợi nhớ: ${art.picture}`} className="size-36 shrink-0 rounded-3xl bg-gradient-to-br from-blossom-100 to-lilac-100 p-2 ring-1 ring-blossom-200">
          {art.art}
        </svg>
        <div className="flex flex-col gap-1.5">
          <p className="flex flex-wrap items-baseline gap-x-3">
            <span lang="zh-CN" className="font-hanzi text-5xl">
              {radical.radical}
            </span>
            {radical.pinyin && <span className="font-display text-2xl font-black text-blossom-700">{radical.pinyin}</span>}
            <span className="text-lg">{radical.meaningVi}</span>
          </p>
          {radical.forms.length > 0 && (
            <p className="text-sm">
              Khi làm bộ ở bên cạnh còn viết thành:{' '}
              <span lang="zh-CN" className="font-hanzi text-xl">
                {radical.forms.join('、')}
              </span>
            </p>
          )}
          <p className="rounded-2xl bg-butter-100 px-3 py-2 text-sm ring-1 ring-line">
            <span className="font-semibold">Gợi nhớ:</span> Hình {art.picture} gợi nhớ nghĩa “{radical.meaningVi}”. {art.hint}
          </p>
          <p className="text-xs text-ink-muted">Hình và mẹo chỉ giúp ghi nhớ, không phải nguồn gốc lịch sử của chữ.</p>
        </div>
      </div>
      <div>
        <p className="mb-1.5 text-sm font-semibold">Chữ có chứa bộ này</p>
        <ul className="flex flex-wrap gap-2">
          {radical.examples
            .filter((e) => e.hanzi && e.pinyin && !e.pendingReview)
            .map((e) => (
              <li key={e.hanzi} className="rounded-xl bg-cream px-2.5 py-1 text-sm ring-1 ring-line">
                <span lang="zh-CN" className="font-hanzi text-lg">
                  {e.hanzi}
                </span>{' '}
                <span className="text-blossom-700">{e.pinyin}</span>
                {e.meaningVi && <span className="text-ink-muted"> · {e.meaningVi}</span>}
              </li>
            ))}
        </ul>
      </div>
      {withWriting && hasStrokeData(radical.radical) && (
        <div className={cn('rounded-2xl ring-1 ring-line p-3')}>
          <p className="mb-2 text-sm font-semibold">Cách viết bộ {radical.radical}</p>
          <StrokeBreakdown hanzi={radical.radical} compact />
        </div>
      )}
    </section>
  )
}
