import { useEffect, useId, useState } from 'react'
import { hanziData } from '@/data/content/foundations'
import { formatSource } from '@/features/lessons/content'
import { cn } from '@/utils/cn'
import { loadStrokeData, type CharacterStrokeJson } from './strokeOrder'
import { findStrokeExample, startRegion, type BasicStroke } from './strokeNames'

function StrokeSvg({ data, index, isolate, label, className }: { data: CharacterStrokeJson; index: number; isolate: boolean; label: string; className?: string }) {
  const marker = useId().replace(/:/g, '')
  const median = data.medians[index]!
  return (
    <svg viewBox="0 0 1024 1024" role="img" aria-label={label} className={cn('rounded-2xl bg-surface ring-1 ring-blossom-200', className)}>
      <defs>
        <marker id={marker} viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="#ffffff" />
        </marker>
      </defs>
      <g stroke="currentColor" className="text-blossom-200" strokeWidth="5" strokeDasharray="14 14" fill="none">
        <line x1="512" y1="0" x2="512" y2="1024" />
        <line x1="0" y1="512" x2="1024" y2="512" />
        <line x1="0" y1="0" x2="1024" y2="1024" />
        <line x1="1024" y1="0" x2="0" y2="1024" />
      </g>
      <g transform="translate(0, 900) scale(1, -1)">
        {data.strokes.map((d, i) =>
          i === index ? <path key={i} d={d} fill="#c2588a" stroke="#c2588a" strokeWidth="20" strokeLinejoin="round" /> : isolate ? null : <path key={i} d={d} fill="#e3dbd2" />,
        )}
        <polyline
          points={median.map((p) => p.join(',')).join(' ')}
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.95"
          strokeWidth={isolate ? 9 : 12}
          strokeLinecap="round"
          strokeLinejoin="round"
          markerEnd={`url(#${marker})`}
        />
        <circle cx={median[0]![0]} cy={median[0]![1]} r={isolate ? 16 : 22} fill="#4d9b78" />
      </g>
    </svg>
  )
}

/** Full explanation of one basic stroke, illustrated with its real shape from an example character. */
export function BasicStrokeDetail({ stroke }: { stroke: BasicStroke }) {
  const example = findStrokeExample(stroke)
  const [data, setData] = useState<CharacterStrokeJson | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!example) return
    let cancelled = false
    loadStrokeData(example.hanzi).then(
      (d) => !cancelled && setData(d),
      () => !cancelled && setFailed(true),
    )
    return () => {
      cancelled = true
    }
  }, [example?.hanzi]) // eslint-disable-line react-hooks/exhaustive-deps -- reload only when the example character changes

  const variants = hanziData.compoundStrokes.filter((c) => c.nameZh.includes(stroke.nameZh))
  return (
    <article className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="font-display text-2xl font-black">
          Nét {stroke.nameVi.toLowerCase()}{' '}
          <span lang="zh-CN" className="font-hanzi text-3xl font-normal">
            {stroke.nameZh}
          </span>
        </h3>
        <span className="font-display text-xl font-black text-blossom-700">{stroke.pinyin}</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-[minmax(0,13rem)_1fr]">
        <div className="flex flex-col items-center gap-2">
          {!example ? (
            <p className="text-sm text-ink-muted">Chưa tìm được nét này trong chữ ví dụ có dữ liệu nét.</p>
          ) : failed ? (
            <p role="alert" className="text-sm text-ink-muted">
              Không tải được hình nét.
            </p>
          ) : !data ? (
            <p role="status" className="text-sm text-ink-muted">
              Đang tải hình nét…
            </p>
          ) : (
            <>
              <StrokeSvg data={data} index={example.index} isolate label={`Hình nét ${stroke.nameVi}: chấm xanh là điểm đặt bút, mũi tên là hướng kéo bút`} className="w-full max-w-52" />
              <div className="flex items-center gap-2 text-xs text-ink-muted">
                <StrokeSvg data={data} index={example.index} isolate={false} label={`Nét ${stroke.nameVi} trong chữ ${example.hanzi}`} className="size-16 shrink-0" />
                <span>
                  Nét {example.index + 1} của chữ{' '}
                  <span lang="zh-CN" className="font-hanzi text-base text-ink">
                    {example.hanzi}
                  </span>
                  {example.name !== stroke.nameZh && (
                    <>
                      {' '}
                      (nét{' '}
                      <span lang="zh-CN" className="font-hanzi">
                        {example.name}
                      </span>
                      )
                    </>
                  )}
                </span>
              </div>
            </>
          )}
        </div>

        <dl className="flex flex-col gap-2 text-sm">
          <div>
            <dt className="font-semibold">Tên gọi</dt>
            <dd>
              Tiếng Việt: <span className="font-semibold">{stroke.nameVi}</span> · Tiếng Trung:{' '}
              <span lang="zh-CN" className="font-hanzi">
                {stroke.nameZh}
              </span>{' '}
              ({stroke.pinyin})
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Hình dáng và hướng nét</dt>
            <dd>{stroke.howToWriteVi}.</dd>
          </div>
          {example && data && (
            <div>
              <dt className="font-semibold">Cách thực hiện</dt>
              <dd>
                <ol className="list-inside list-decimal">
                  <li>Đặt bút tại chấm xanh ({startRegion(data.medians[example.index]![0]!)}).</li>
                  <li>{stroke.howToWriteVi} — đi đúng theo mũi tên.</li>
                  <li>Nhấc bút ở đầu mũi tên; nét chỉ viết một lần, không tô lại.</li>
                </ol>
              </dd>
            </div>
          )}
          <div>
            <dt className="font-semibold">Ví dụ chữ có nét này</dt>
            <dd className="flex flex-wrap gap-2">
              {stroke.examples.map((e) => (
                <span key={e.hanzi} className="rounded-xl bg-cream px-2 py-1 ring-1 ring-line">
                  <span lang="zh-CN" className="font-hanzi text-lg">
                    {e.hanzi}
                  </span>{' '}
                  {e.pinyin && <span className="text-blossom-700">{e.pinyin}</span>}
                  {e.meaningVi && <span className="text-ink-muted"> · {e.meaningVi}</span>}
                </span>
              ))}
            </dd>
          </div>
          {variants.length > 0 && (
            <div>
              <dt className="font-semibold">Nét phát sinh có chứa nét này</dt>
              <dd className="text-ink-muted">
                {variants.map((v, i) => (
                  <span key={v.nameZh}>
                    {i > 0 && ', '}
                    {v.nameVi} (
                    <span lang="zh-CN" className="font-hanzi">
                      {v.nameZh}
                    </span>
                    )
                  </span>
                ))}
              </dd>
            </div>
          )}
          <dd className="text-xs text-ink-muted">
            Nguồn: {stroke.sources.map(formatSource).join('; ')} · Hình nét: Make Me a Hanzi; vị trí nét trong chữ ví dụ theo tên nét cnchar-order đã đối chiếu.
          </dd>
        </dl>
      </div>
    </article>
  )
}
