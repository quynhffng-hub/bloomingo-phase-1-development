import { lazy, Suspense } from 'react'

const WritingStudioPage = lazy(() => import('@/features/skills/WritingStudioPage').then((m) => ({ default: m.WritingStudioPage })))

export function LazyWritingStudio() {
  return (
    <Suspense
      fallback={
        <p role="status" className="py-10 text-center font-semibold text-ink-muted">
          Đang mở…
        </p>
      }
    >
      <WritingStudioPage />
    </Suspense>
  )
}
