import { lazy, Suspense } from 'react'

const HanziStudioPage = lazy(() => import('@/features/hanzi/HanziStudioPage').then((m) => ({ default: m.HanziStudioPage })))

export function LazyHanziStudio() {
  return (
    <Suspense
      fallback={
        <p role="status" className="py-10 text-center font-semibold text-ink-muted">
          Đang mở Chữ Hán…
        </p>
      }
    >
      <HanziStudioPage />
    </Suspense>
  )
}
