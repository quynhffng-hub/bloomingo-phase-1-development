import { lazy, Suspense } from 'react'

const ListeningStudioPage = lazy(() => import('@/features/skills/ListeningStudioPage').then((m) => ({ default: m.ListeningStudioPage })))

export function LazyListeningStudio() {
  return (
    <Suspense
      fallback={
        <p role="status" className="py-10 text-center font-semibold text-ink-muted">
          Đang mở…
        </p>
      }
    >
      <ListeningStudioPage />
    </Suspense>
  )
}
