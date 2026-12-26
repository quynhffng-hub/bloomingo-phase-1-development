import { lazy, Suspense } from 'react'

const PinyinStudioPage = lazy(() => import('@/features/pinyin/PinyinStudioPage').then((m) => ({ default: m.PinyinStudioPage })))

export function LazyPinyinStudio() {
  return (
    <Suspense
      fallback={
        <p role="status" className="py-10 text-center font-semibold text-ink-muted">
          Đang mở Pinyin Studio…
        </p>
      }
    >
      <PinyinStudioPage />
    </Suspense>
  )
}
