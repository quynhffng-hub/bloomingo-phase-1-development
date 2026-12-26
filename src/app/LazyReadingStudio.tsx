import { lazy, Suspense } from 'react'

const ReadingStudioPage = lazy(() => import('@/features/skills/ReadingStudioPage').then((m) => ({ default: m.ReadingStudioPage })))

export function LazyReadingStudio() {
  return (
    <Suspense
      fallback={
        <p role="status" className="py-10 text-center font-semibold text-ink-muted">
          Đang mở…
        </p>
      }
    >
      <ReadingStudioPage />
    </Suspense>
  )
}
