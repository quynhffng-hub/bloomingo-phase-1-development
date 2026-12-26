import { lazy, Suspense } from 'react'

const GameRoute = lazy(() => import('@/features/games/GameRoute').then((m) => ({ default: m.GameRoute })))

export function LazyGameRoute() {
  return (
    <Suspense
      fallback={
        <p role="status" className="py-10 text-center font-semibold text-ink-muted">
          Đang mở trò chơi…
        </p>
      }
    >
      <GameRoute />
    </Suspense>
  )
}
