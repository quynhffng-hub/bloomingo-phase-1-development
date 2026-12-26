import { ArrowLeft, CalendarClock, Check } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { paths } from '@/app/navigation'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Notice } from '@/components/ui/Notice'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { curriculumStages } from '@/data/curriculum/stages'
import { findLearnModule } from '@/data/learn/modules'
import { usePageTitle } from '@/hooks/usePageTitle'
import { NotFoundPage } from '@/features/not-found/NotFoundPage'
import { accentClasses } from '@/utils/accent'
import { cn } from '@/utils/cn'
import { LessonList } from '@/features/lessons/LessonList'
import { RelatedGames } from '@/features/games/RelatedGames'
import { moduleIcons } from './moduleIcons'

const allUnits = curriculumStages.flatMap((stage) => stage.units.map((unit) => ({ stage, unit })))

export function LearnModulePage() {
  const { moduleId } = useParams()
  const module = findLearnModule(moduleId)
  usePageTitle(module ? module.title : 'Không tìm thấy')

  if (!module) return <NotFoundPage message="Không tìm thấy mô-đun học tập này." backTo={paths.learn} backLabel="Về mục Học tập" />

  const Icon = moduleIcons[module.icon]
  const accent = accentClasses[module.accent]
  const units = allUnits.filter(({ unit }) => module.relatedUnitIds.includes(unit.id))
  const hasLessons = units.some(({ unit }) => unit.lessonIds.length > 0)

  return (
    <div className="flex flex-col gap-6">
      <Link to={paths.learn} className="inline-flex w-fit items-center gap-1.5 rounded-full px-1 text-sm font-semibold text-ink-muted hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden="true" />
        Học tập
      </Link>

      <Card padding="lg" className={cn('relative overflow-hidden', accent.soft)}>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <span className={cn('grid size-16 shrink-0 place-items-center rounded-3xl bg-surface shadow-soft', accent.text)}>
            <Icon className="size-8" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={module.status} />
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-muted">
                <CalendarClock className="size-3.5" aria-hidden="true" />
                Dự kiến: {module.plannedFor}
              </span>
            </div>
            <h1 className="mt-2 flex flex-wrap items-baseline gap-x-3 text-3xl font-black sm:text-4xl">
              {module.title}
              {module.termZh && (
                <span lang="zh-CN" className={cn('font-hanzi text-2xl font-medium', accent.text)}>
                  {module.termZh}
                </span>
              )}
            </h1>
            <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{module.summary}</p>
          </div>
        </div>
      </Card>

      <RelatedGames moduleId={module.id} />

      {hasLessons ? (
        <Card as="section" aria-labelledby="lessons-heading">
          <h2 id="lessons-heading" className="text-xl font-extrabold">
            Bài học
          </h2>
          <p className="mt-1 text-sm text-ink-muted">Nội dung lấy từ tài liệu tham khảo của dự án. Nút “Nghe” dùng giọng đọc của thiết bị; chất lượng tùy thiết bị.</p>
          <div className="mt-4 flex flex-col gap-5">
            {units.map(({ stage, unit }) => (
              <div key={unit.id}>
                <p className="mb-2 text-sm font-semibold text-ink-muted">
                  {stage.label} · Bài {unit.order}: {unit.title}
                </p>
                {unit.lessonIds.length > 0 ? (
                  <LessonList lessonIds={unit.lessonIds} />
                ) : (
                  <p className="rounded-2xl bg-cream px-4 py-3 text-sm text-ink-muted ring-1 ring-line">Chưa có tài liệu nguồn cho bài này.</p>
                )}
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <Notice title="Mô-đun đang được xây dựng">
          Chưa có bài học hay bài tập tương tác trong mô-đun này. Nội dung tiếng Trung sẽ được bổ sung từ tài liệu nguồn trước khi phát hành.
        </Notice>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card as="section" aria-labelledby="planned-heading">
          <h2 id="planned-heading" className="text-xl font-extrabold">
            {hasLessons ? 'Nội dung mô-đun' : 'Nội dung dự kiến'}
          </h2>
          <ul className="mt-4 flex flex-col gap-3">
            {module.plannedContent.map((item) => (
              <li key={item} className="flex gap-3 text-[15px] leading-relaxed">
                <span className={cn('mt-0.5 grid size-6 shrink-0 place-items-center rounded-full', accent.icon)}>
                  <Check className="size-3.5" aria-hidden="true" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </Card>

        <Card as="section" aria-labelledby="units-heading">
          <h2 id="units-heading" className="text-xl font-extrabold">
            Bài liên quan trên lộ trình
          </h2>
          {units.length > 0 ? (
            <ul className="mt-4 flex flex-col gap-2">
              {units.map(({ stage, unit }) => (
                <li key={unit.id}>
                  <Link
                    to={paths.roadmapUnit(unit.id)}
                    className="flex items-center justify-between gap-3 rounded-2xl bg-cream px-4 py-3 ring-1 ring-line transition hover:bg-blossom-50 hover:ring-blossom-200"
                  >
                    <span>
                      <span className="block text-xs font-semibold text-ink-muted">
                        {stage.label} · Bài {unit.order}
                      </span>
                      <span className="font-semibold">{unit.title}</span>
                    </span>
                    <span className="text-xs font-semibold text-blossom-700">Xem</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm leading-relaxed text-ink-muted">
              Mô-đun này sẽ được gắn vào các chặng sau của lộ trình khi chương trình chi tiết hoàn thiện.
            </p>
          )}
          <ButtonLink to={paths.roadmap} variant="secondary" size="sm" className="mt-5">
            Mở Lộ trình
          </ButtonLink>
        </Card>
      </div>
    </div>
  )
}
