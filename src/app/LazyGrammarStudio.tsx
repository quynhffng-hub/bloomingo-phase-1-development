import { lazy, Suspense } from 'react'

const GrammarStudioPage = lazy(() => import('@/features/skills/GrammarStudioPage').then((m) => ({ default: m.GrammarStudioPage })))

export function LazyGrammarStudio() {
  return (
    <Suspense
      fallback={
        <p role="status" className="py-10 text-center font-semibold text-ink-muted">
          Đang mở…
        </p>
      }
    >
      <GrammarStudioPage />
    </Suspense>
  )
}
