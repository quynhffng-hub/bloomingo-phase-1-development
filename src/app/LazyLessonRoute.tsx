import { lazy, Suspense } from 'react'
import { TieuAi } from '@/components/mascot/TieuAi'

// The lesson player carries the full content data; load it only when a lesson is opened.
const LessonRoute = lazy(() => import('@/features/lessons/LessonPage').then((m) => ({ default: m.LessonRoute })))

function LessonLoading() {
  return (
    <div role="status" className="grid min-h-dvh place-items-center p-6 text-center">
      <div>
        <TieuAi className="mx-auto size-28" label={null} />
        <p className="mt-3 font-semibold text-ink-muted">Đang mở bài học…</p>
      </div>
    </div>
  )
}

export function LazyLessonRoute() {
  return (
    <Suspense fallback={<LessonLoading />}>
      <LessonRoute />
    </Suspense>
  )
}
