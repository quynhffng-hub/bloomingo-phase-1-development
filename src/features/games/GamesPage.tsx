import { useMemo, useState } from 'react'
import { CalendarClock, Clock, Lock, Play, Target } from 'lucide-react'
import { paths } from '@/app/navigation'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Notice } from '@/components/ui/Notice'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge, Tag } from '@/components/ui/StatusBadge'
import { gameSkillLabels, games, type GameDefinition, type GameSkill } from '@/data/games/games'
import { usePageTitle } from '@/hooks/usePageTitle'
import { accentClasses } from '@/utils/accent'
import { cn } from '@/utils/cn'

type Filter = GameSkill | 'all'

function GameCard({ game }: { game: GameDefinition }) {
  const accent = accentClasses[game.accent]
  const playable = game.status === 'available'
  const hintId = `${game.id}-hint`
  return (
    <article className="flex h-full flex-col rounded-3xl bg-surface p-5 shadow-soft ring-1 ring-line/70">
      <div className="flex items-start justify-between gap-3">
        <span className={cn('grid size-14 place-items-center rounded-2xl text-3xl', accent.soft)} aria-hidden="true">
          {game.emoji}
        </span>
        <StatusBadge status={game.status} />
      </div>
      <h2 className="mt-4 text-xl font-extrabold">{game.name}</h2>
      <p className="mt-1 flex gap-1.5 text-sm font-semibold text-ink">
        <Target className={cn('mt-0.5 size-4 shrink-0', accent.text)} aria-hidden="true" />
        {game.objective}
      </p>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">{game.mechanic}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {game.skills.map((skill) => (
          <Tag key={skill} className={cn(accent.soft, accent.text)}>
            {gameSkillLabels[skill]}
          </Tag>
        ))}
        <Tag>
          <Clock className="size-3.5" aria-hidden="true" />
          {game.durationLabel}
        </Tag>
      </div>
      <div className="mt-5 border-t border-line pt-4">
        {playable ? (
          <ButtonLink to={paths.game(game.id)} className="w-full">
            <Play className="size-4" aria-hidden="true" />
            Chơi ngay
          </ButtonLink>
        ) : (
          <>
            <Button variant="secondary" className="w-full" disabled aria-describedby={hintId}>
              <Lock className="size-4" aria-hidden="true" />
              Chưa thể chơi
            </Button>
            <p id={hintId} className="mt-2 flex items-center justify-center gap-1 text-xs text-ink-muted">
              <CalendarClock className="size-3.5" aria-hidden="true" />
              Dự kiến: {game.plannedFor}
            </p>
          </>
        )}
      </div>
    </article>
  )
}

export function GamesPage() {
  usePageTitle('Trò chơi')
  const [filter, setFilter] = useState<Filter>('all')

  const skills = useMemo(() => Array.from(new Set(games.flatMap((g) => g.skills))), [])
  const visible = filter === 'all' ? games : games.filter((g) => g.skills.includes(filter))
  const filters: Array<{ id: Filter; label: string }> = [{ id: 'all', label: 'Tất cả' }, ...skills.map((s) => ({ id: s, label: gameSkillLabels[s] }))]

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Trò chơi"
        title="Học mà chơi, chơi mà học"
        description="Mỗi trò chơi gắn với một mục tiêu học tập rõ ràng và chỉ kiểm tra nội dung bạn đã được học. Một lượt chơi chỉ khoảng 1–3 phút."
      />
      <Notice title="Cả 7 trò chơi đã chơi được">
        Mọi câu hỏi lấy từ nội dung bài học và thư viện từ vựng đã có nguồn. Kết quả được lưu vào phần luyện tập (trò chơi không cộng XP).
      </Notice>

      <div role="group" aria-label="Lọc theo kỹ năng" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
        {filters.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
            className={cn(
              'shrink-0 rounded-full px-4 py-2 text-sm font-semibold ring-1 transition',
              filter === id ? 'bg-blossom-600 text-white ring-blossom-600' : 'bg-surface text-ink-muted ring-line hover:text-ink hover:ring-blossom-300',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">
        Đang hiển thị {visible.length} trò chơi
      </p>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {visible.map((game) => (
          <li key={game.id}>
            <GameCard game={game} />
          </li>
        ))}
      </ul>
    </div>
  )
}
