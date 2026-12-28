import { lazy, Suspense } from 'react'

const SpeakingStudioPage = lazy(() => import('@/features/skills/SpeakingStudioPage').then((m) => ({ default: m.SpeakingStudioPage })))

export function LazySpeakingStudio() {
  return (
    <Suspense
      fallback={
        <p role="status" className="py-10 text-center font-semibold text-ink-muted">
          Đang mở…
        </p>
      }
    >
      <SpeakingStudioPage />
    </Suspense>
  )
}
