import { BookOpen, Dumbbell } from 'lucide-react'
import { curriculumStages } from '@/data/curriculum/stages'
import { useLearnerData } from '@/hooks/useLearnerData'
import { ProgressBar } from '@/components/ui/Progress'

/** Lesson completion + practice summary for one module — same block on every studio page. */
export function ModuleProgress({ moduleId, unitIds }: { moduleId: string; unitIds: string[] }) {
  const { progress } = useLearnerData()
  const lessonIds = curriculumStages.flatMap((s) => s.units).filter((u) => unitIds.includes(u.id)).flatMap((u) => u.lessonIds)
  const done = lessonIds.filter((id) => progress.completedLessonIds.includes(id)).length
  const practice = progress.practice[moduleId]
  const pct = lessonIds.length ? Math.round((done / lessonIds.length) * 100) : 0
  return (
    <div className="w-full rounded-2xl bg-surface p-4 shadow-soft ring-1 ring-line/70 sm:w-72">
      <p className="flex items-center gap-1.5 text-sm font-semibold">
        <BookOpen className="size-4 text-blossom-600" aria-hidden="true" />
        Bài học: {done}/{lessonIds.length}
      </p>
      <ProgressBar value={pct} label="Tiến độ bài học của mô-đun" className="mt-2 h-2" />
      <p className="mt-3 flex items-center gap-1.5 text-sm text-ink-muted">
        <Dumbbell className="size-4" aria-hidden="true" />
        {practice ? `Luyện tập: ${practice.sessions} lượt · cao nhất ${Math.round(practice.bestScore * 100)}%` : 'Chưa có lượt luyện tập'}
      </p>
    </div>
  )
}
