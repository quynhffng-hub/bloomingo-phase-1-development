import { useEffect, useId, useState } from 'react'
import { BookA, ChevronDown, CircleCheck, Flag, LockKeyhole, MapPin, Sprout } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { paths } from '@/app/navigation'
import { Card } from '@/components/ui/Card'
import { Notice } from '@/components/ui/Notice'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge, Tag } from '@/components/ui/StatusBadge'
import type { CurriculumStage, CurriculumUnit } from '@/data/curriculum/schema'
import { curriculumStages } from '@/data/curriculum/stages'
import { useLearnerData, useProgressOverview } from '@/hooks/useLearnerData'
import { usePageTitle } from '@/hooks/usePageTitle'
import { getStageAccess, getUnitState, type StageAccess, type UnitState } from '@/services/progress/progress'
import { LessonList } from '@/features/lessons/LessonList'
import { unitVocabulary } from '@/features/vocabulary/unitVocab'
import { cn } from '@/utils/cn'

const unitStateLabel: Record<UnitState, string> = {
  completed: 'Đã hoàn thành',
  'in-progress': 'Đang học',
  'not-started': 'Chưa bắt đầu',
  'content-pending': 'Đang soạn nội dung',
}

function lockMessage(access: StageAccess, previous: CurriculumStage | undefined): string {
  const prevLabel = previous ? previous.label : 'chặng trước'
  if (access.reason === 'previous-stage-content-pending') {
    return `Mở khoá sau khi hoàn thành ${prevLabel}. Nội dung bài học của ${prevLabel} đang được soạn.`
  }
  return `Hoàn thành tất cả bài của ${prevLabel} để mở khoá chặng này.`
}

/** "Từ vựng của bài (N)" → vocabulary library filtered to this unit. */
function UnitVocabLink({ unitId }: { unitId: string }) {
  const count = unitVocabulary(unitId).length
  if (count === 0) return null
  return (
    <Link to={`${paths.learnModule('vocabulary')}?unit=${unitId}`} className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-blossom-700 hover:underline">
      <BookA className="size-4" aria-hidden="true" />
      Từ vựng của bài ({count})
    </Link>
  )
}

function UnitRow({ unit, state, highlighted }: { unit: CurriculumUnit; state: UnitState; highlighted: boolean }) {
  return (
    <li
      id={`bai-${unit.id}`}
      className={cn(
        'flex scroll-mt-24 items-start gap-3 rounded-2xl px-4 py-3 transition',
        highlighted ? 'bg-blossom-100 ring-2 ring-blossom-400' : 'bg-cream ring-1 ring-line',
      )}
    >
      <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-surface font-display text-sm font-extrabold text-blossom-700 ring-1 ring-blossom-200">
        {unit.order}
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex flex-wrap items-baseline gap-x-2 font-semibold">
          {unit.title}
          {unit.termZh && (
            <span className="text-sm font-medium text-lilac-700">
              <span lang="zh-CN" className="font-hanzi">
                {unit.termZh}
              </span>{' '}
              · {unit.termPinyin}
            </span>
          )}
        </p>
        <p className="mt-0.5 text-sm text-ink-muted">{unit.description}</p>
        {highlighted && <p className="mt-1 text-xs font-semibold text-blossom-700">Bài được đề xuất cho bạn</p>}
        {unit.lessonIds.length > 0 && (
          <div className="mt-3">
            <LessonList lessonIds={unit.lessonIds} compact />
          </div>
        )}
        <UnitVocabLink unitId={unit.id} />
      </div>
      {state === 'content-pending' ? (
        <StatusBadge status="coming-soon" className="shrink-0" />
      ) : (
        <Tag className="shrink-0">{unitStateLabel[state]}</Tag>
      )}
    </li>
  )
}

function StageCard({
  stage,
  previous,
  access,
  expanded,
  onToggle,
  highlightUnitId,
  isCurrent,
}: {
  stage: CurriculumStage
  previous?: CurriculumStage
  access: StageAccess
  expanded: boolean
  onToggle: () => void
  highlightUnitId: string | null
  isCurrent: boolean
}) {
  const { progress } = useLearnerData()
  const panelId = useId()
  const units = [...stage.units].sort((a, b) => a.order - b.order)

  return (
    <li className="relative pl-14 sm:pl-16">
      <span
        aria-hidden="true"
        className={cn(
          'absolute left-0 top-4 grid size-11 place-items-center rounded-full font-display text-lg font-black ring-4 ring-cream sm:size-12',
          access.unlocked ? 'bg-blossom-400 text-ink shadow-soft' : 'bg-cream-200 text-ink-muted',
        )}
      >
        {access.unlocked ? stage.order : <LockKeyhole className="size-5" />}
      </span>
      <Card padding="none" className={cn(!access.unlocked && 'bg-surface/70')}>
        <h2>
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={expanded}
            aria-controls={panelId}
            className="flex w-full items-start gap-3 rounded-3xl p-5 text-left sm:p-6"
          >
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-blossom-700">{stage.label}</span>
                {isCurrent && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-mint-100 px-2.5 py-1 text-xs font-semibold text-mint-700 ring-1 ring-mint-200">
                    <MapPin className="size-3.5" aria-hidden="true" />
                    Bạn đang ở đây
                  </span>
                )}
                {!access.unlocked && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-cream-200 px-2.5 py-1 text-xs font-semibold text-ink-muted">
                    <LockKeyhole className="size-3.5" aria-hidden="true" />
                    Đã khoá
                  </span>
                )}
              </span>
              <span className="mt-1 block font-display text-xl font-extrabold text-ink sm:text-2xl">{stage.title}</span>
              {stage.approxLevel && <span className="mt-0.5 block text-sm text-ink-muted">{stage.approxLevel}*</span>}
              <span className="mt-2 block text-[15px] leading-relaxed text-ink">{stage.goal}</span>
            </span>
            <ChevronDown className={cn('mt-1 size-5 shrink-0 text-ink-muted transition', expanded && 'rotate-180')} aria-hidden="true" />
          </button>
        </h2>
        {expanded && (
          <div id={panelId} className="animate-fade-up border-t border-line px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
            {!access.unlocked && (
              <p className="mb-4 flex gap-2 rounded-2xl bg-cream-200 p-3 text-sm text-ink">
                <LockKeyhole className="mt-0.5 size-4 shrink-0 text-ink-muted" aria-hidden="true" />
                {lockMessage(access, previous)}
              </p>
            )}
            <p className="text-sm font-semibold text-ink-muted">Chủ đề chính</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {stage.topics.map((topic) => (
                <li key={topic}>
                  <Tag className="bg-lilac-100 text-lilac-700">{topic}</Tag>
                </li>
              ))}
            </ul>
            {units.length > 0 ? (
              <>
                <p className="mt-5 text-sm font-semibold text-ink-muted">Các bài ({units.length})</p>
                <ol className="mt-2 flex flex-col gap-2">
                  {units.map((unit) => (
                    <UnitRow key={unit.id} unit={unit} state={getUnitState(unit, progress)} highlighted={unit.id === highlightUnitId} />
                  ))}
                </ol>
              </>
            ) : (
              <p className="mt-5 text-sm text-ink-muted">Danh sách bài chi tiết của chặng này sẽ được bổ sung trong các giai đoạn sau.</p>
            )}
            {stage.checkpoint && (
              <p className="mt-5 flex gap-2 rounded-2xl bg-butter-100 p-3 text-sm text-ink ring-1 ring-butter-200">
                <Flag className="mt-0.5 size-4 shrink-0 text-butter-700" aria-hidden="true" />
                <span>
                  <span className="font-semibold">Điểm kiểm tra: </span>
                  {stage.checkpoint}
                </span>
              </p>
            )}
          </div>
        )}
      </Card>
    </li>
  )
}

export function RoadmapPage() {
  usePageTitle('Lộ trình')
  const { progress } = useLearnerData()
  const overview = useProgressOverview()
  const [searchParams] = useSearchParams()
  const highlightUnitId = searchParams.get('bai')
  const stages = [...curriculumStages].sort((a, b) => a.order - b.order)

  const highlightedStageId = stages.find((s) => s.units.some((u) => u.id === highlightUnitId))?.id
  const currentStageId = overview.nextUnit?.stage.id ?? stages[0]?.id
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set([highlightedStageId ?? currentStageId ?? '']))

  useEffect(() => {
    if (!highlightUnitId) return
    const el = document.getElementById(`bai-${highlightUnitId}`)
    el?.scrollIntoView?.({ behavior: 'smooth', block: 'center' })
  }, [highlightUnitId])

  const toggle = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Lộ trình"
        title="Hành trình nở hoa"
        description="7 chặng từ người mới hoàn toàn đến cao cấp. Mỗi chặng có mục tiêu, các bài học và một điểm kiểm tra."
        aside={
          <div className="flex items-center gap-3 rounded-2xl bg-surface px-4 py-3 shadow-soft ring-1 ring-line/70">
            <Sprout className="size-6 text-mint-600" aria-hidden="true" />
            <div className="text-sm">
              <p className="font-semibold text-ink">
                {overview.completedUnits}/{overview.totalUnits} bài đã hoàn thành
              </p>
              <p className="text-ink-muted">Tiến độ lưu trên trình duyệt này</p>
            </div>
          </div>
        }
      />

      <div className="flex justify-end gap-2">
        <button
          type="button"
          className="rounded-full px-3 py-1.5 text-sm font-semibold text-ink-muted hover:bg-cream-200 hover:text-ink"
          onClick={() => setExpanded(new Set(stages.map((s) => s.id)))}
        >
          Mở tất cả
        </button>
        <button
          type="button"
          className="rounded-full px-3 py-1.5 text-sm font-semibold text-ink-muted hover:bg-cream-200 hover:text-ink"
          onClick={() => setExpanded(new Set())}
        >
          Thu gọn
        </button>
      </div>

      <ol className="relative flex flex-col gap-5 before:absolute before:bottom-6 before:left-[21px] before:top-6 before:w-0.5 before:border-l-2 before:border-dashed before:border-blossom-200 sm:before:left-[23px]">
        {stages.map((stage, index) => (
          <StageCard
            key={stage.id}
            stage={stage}
            previous={stages[index - 1]}
            access={getStageAccess(stages, stage.id, progress)}
            expanded={expanded.has(stage.id)}
            onToggle={() => toggle(stage.id)}
            highlightUnitId={highlightUnitId}
            isCurrent={stage.id === currentStageId}
          />
        ))}
      </ol>

      <div className="flex items-start gap-2 text-xs leading-relaxed text-ink-muted">
        <CircleCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <p>
          * Mức HSK chỉ là tương đương gần đúng để bạn dễ hình dung, không phải chứng chỉ HSK chính thức. Danh sách từ vựng và nhãn cấp độ sẽ được đối chiếu với nguồn chính thức trước khi phát hành.
        </p>
      </div>

      <Notice>Hoàn thành tất cả bài học của một chặng để mở khoá chặng tiếp theo. Bài 1 và Bài 10 của Chặng 0 chưa có tài liệu nguồn nên Chặng 1 tạm thời vẫn khoá.</Notice>
    </div>
  )
}
