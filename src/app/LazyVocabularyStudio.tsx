import { lazy, Suspense } from 'react'

const VocabularyStudioPage = lazy(() => import('@/features/vocabulary/VocabularyStudioPage').then((m) => ({ default: m.VocabularyStudioPage })))

export function LazyVocabularyStudio() {
  return (
    <Suspense
      fallback={
        <p role="status" className="py-10 text-center font-semibold text-ink-muted">
          Đang mở Từ vựng…
        </p>
      }
    >
      <VocabularyStudioPage />
    </Suspense>
  )
}
