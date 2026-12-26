import { Gamepad2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths } from '@/app/navigation'
import { games } from '@/data/games/games'

/** "Trò chơi liên quan" — playable games that use this module's content. */
export function RelatedGames({ moduleId }: { moduleId: string }) {
  const list = games.filter((g) => g.status === 'available' && g.relatedModuleIds.includes(moduleId))
  if (list.length === 0) return null
  return (
    <nav aria-label="Trò chơi liên quan" className="flex flex-wrap items-center gap-2 text-sm">
      <span className="flex items-center gap-1.5 font-semibold text-ink-muted">
        <Gamepad2 className="size-4" aria-hidden="true" />
        Trò chơi liên quan:
      </span>
      {list.map((g) => (
        <Link key={g.id} to={paths.game(g.id)} className="rounded-full bg-surface px-3 py-1.5 font-semibold ring-1 ring-line hover:ring-blossom-300">
          <span aria-hidden="true">{g.emoji}</span> {g.name}
        </Link>
      ))}
    </nav>
  )
}
