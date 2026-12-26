import { lazy, Suspense } from 'react'

const NumbersStudioPage = lazy(() => import('@/features/numbers/NumbersStudioPage').then((m) => ({ default: m.NumbersStudioPage })))

export function LazyNumbersStudio() {
  return (
    <Suspense
      fallback={
        <p role="status" className="py-10 text-center font-semibold text-ink-muted">
          Đang mở Số đếm…
        </p>
      }
    >
      <NumbersStudioPage />
    </Suspense>
  )
}
