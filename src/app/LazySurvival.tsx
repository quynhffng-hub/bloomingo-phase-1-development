import { lazy, Suspense } from 'react'

const SurvivalPage = lazy(() => import('@/features/survival/SurvivalPage').then((m) => ({ default: m.SurvivalPage })))

export function LazySurvival() {
  return (
    <Suspense
      fallback={
        <p role="status" className="py-10 text-center font-semibold text-ink-muted">
          Đang mở…
        </p>
      }
    >
      <SurvivalPage />
    </Suspense>
  )
}
