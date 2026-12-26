import { CircleCheck, PlayCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { paths } from '@/app/navigation'
import { findLesson } from '@/data/lessons/lessons'
import { useLearnerData } from '@/hooks/useLearnerData'
import { cn } from '@/utils/cn'

/** Lessons of one curriculum unit, with completion state and best score from local progress. */
export function LessonList({ lessonIds, compact = false }: { lessonIds: string[]; compact?: boolean }) {
  const { progress } = useLearnerData()
  return (
    <ul className="flex flex-col gap-2">
      {lessonIds.map((id) => {
        const lesson = findLesson(id)
        if (!lesson) return null
        const done = progress.completedLessonIds.includes(id)
        const best = progress.lessonResults[id]?.bestScore
        return (
          <li key={id}>
            <Link
              to={paths.lesson(id)}
              className={cn(
                'flex items-center gap-3 rounded-2xl ring-1 transition hover:ring-blossom-300',
                compact ? 'bg-surface px-3 py-2' : 'bg-cream px-4 py-3',
                done ? 'ring-mint-200' : 'ring-line',
              )}
            >
              {done ? (
                <CircleCheck className="size-5 shrink-0 text-mint-600" aria-hidden="true" />
              ) : (
                <PlayCircle className="size-5 shrink-0 text-blossom-600" aria-hidden="true" />
              )}
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">{lesson.title}</span>
                <span className="block text-xs text-ink-muted">
                  {lesson.estimatedMinutes} phút
                  {done ? ` · Đã hoàn thành${best !== undefined ? ` · Điểm cao nhất ${Math.round(best * 100)}%` : ''}` : ' · Chưa học'}
                </span>
              </span>
              <span className="shrink-0 text-xs font-semibold text-blossom-700">{done ? 'Học lại' : 'Học'}</span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
