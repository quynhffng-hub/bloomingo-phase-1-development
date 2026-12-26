import { ArrowRight, BookOpen, Calculator, Clock, Gamepad2, PawPrint, PenLine, Route, Sparkles, Star, Target, UserRound, X, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { paths } from '@/app/navigation'
import { MascotCompanion } from '@/components/mascot/MascotCompanion'
import { TieuAi } from '@/components/mascot/TieuAi'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { SectionHeading } from '@/components/ui/PageHeader'
import { ProgressRing } from '@/components/ui/Progress'
import { StatusBadge, Tag } from '@/components/ui/StatusBadge'
import { findLesson } from '@/data/lessons/lessons'
import { tieuAi } from '@/data/mascot/tieuAi'
import { useLearnerData, useProgressOverview } from '@/hooks/useLearnerData'
import { usePageTitle } from '@/hooks/usePageTitle'
import type { Accent, FeatureStatus } from '@/types/common'
import { accentClasses } from '@/utils/accent'
import { cn } from '@/utils/cn'
import { buildGreeting } from '@/utils/greeting'

function GreetingHero() {
  const { profile } = useLearnerData()
  const greeting = buildGreeting(new Date(), profile.displayName)
  return (
    <Card padding="lg" className="relative overflow-hidden bg-gradient-to-br from-blossom-100 via-surface to-lilac-100">
      <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 size-48 rounded-full bg-butter-100/70 blur-2xl" />
      <div className="relative flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
        <div className="text-center sm:text-left">
          <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-surface/80 px-3 py-1 text-xs font-semibold text-blossom-700 ring-1 ring-blossom-200">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Learn Chinese, Bloom Every Day
          </p>
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl">{greeting}</h1>
          <p className="mt-2 max-w-md text-[15px] leading-relaxed text-ink-muted sm:text-base">
            Mỗi ngày một chút — từ Pinyin, thanh điệu đến những câu tiếng Trung đầu tiên.
          </p>
          {!profile.displayName && (
            <p className="mt-3 text-sm text-ink-muted">
              <Link to={paths.profile} className="font-semibold text-blossom-700 underline decoration-blossom-300 underline-offset-4 hover:decoration-blossom-600">
                Thêm tên của bạn
              </Link>{' '}
              để {tieuAi.name} chào bạn đúng tên nhé.
            </p>
          )}
        </div>
        <TieuAi className="size-36 shrink-0 sm:size-44" />
      </div>
    </Card>
  )
}

function Stat({ icon: Icon, label, value, accent }: { icon: LucideIcon; label: string; value: string; accent: Accent }) {
  return (
    <div className={cn('rounded-2xl p-3', accentClasses[accent].soft)}>
      <dt className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted">
        <Icon className={cn('size-4', accentClasses[accent].text)} aria-hidden="true" />
        {label}
      </dt>
      <dd className="mt-1 font-display text-xl font-extrabold text-ink">{value}</dd>
    </div>
  )
}

function ProgressSection() {
  const { profile } = useLearnerData()
  const overview = useProgressOverview()
  const hasLessons = overview.availableLessons > 0

  return (
    <Card as="section" aria-labelledby="progress-heading" className="lg:col-span-3">
      <SectionHeading id="progress-heading" title="Tiến độ học tập" />
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
        <ProgressRing value={overview.percent} label="Tỉ lệ bài học đã hoàn thành">
          <div>
            <p className="font-display text-3xl font-black text-ink">{overview.percent}%</p>
            <p className="text-xs font-medium text-ink-muted">{hasLessons ? 'đã hoàn thành' : 'chưa bắt đầu'}</p>
          </div>
        </ProgressRing>
        <div className="w-full flex-1">
          <dl className="grid grid-cols-2 gap-3">
            <Stat icon={BookOpen} label="Bài đã học" value={`${overview.completedLessons}`} accent="blossom" />
            <Stat icon={Star} label="Điểm XP" value={`${overview.xp}`} accent="butter" />
            <Stat icon={Sparkles} label="Từ đã học" value={`${overview.wordsLearned}`} accent="mint" />
            <Stat icon={Target} label="Mục tiêu mỗi ngày" value={`${profile.dailyStudyTime} phút`} accent="lilac" />
          </dl>
          <p className="mt-4 text-sm leading-relaxed text-ink-muted">
            {hasLessons
              ? `Bạn đã hoàn thành ${overview.completedLessons}/${overview.availableLessons} bài học hiện có.`
              : 'Chưa có bài học nào.'}{' '}
            <Link to={paths.profile} className="font-semibold text-blossom-700 underline decoration-blossom-300 underline-offset-4 hover:decoration-blossom-600">
              Đổi mục tiêu
            </Link>
          </p>
        </div>
      </div>
    </Card>
  )
}

/** Placement-test suggestion: offered to learners who said they already know some Chinese, or shows the saved result. */
function PlacementHint() {
  const { profile, progress } = useLearnerData()
  const rec = findLesson(progress.placement?.recommendedLessonId ?? undefined)
  if (progress.placement) {
    if (!rec || progress.completedLessonIds.includes(rec.id)) return null
    return (
      <p className="mt-3 text-sm">
        Gợi ý từ bài kiểm tra xếp lớp:{' '}
        <Link to={paths.lesson(rec.id)} className="font-semibold text-blossom-700 underline">
          {rec.title}
        </Link>
      </p>
    )
  }
  if (profile.currentLevel !== 'some-pinyin' && profile.currentLevel !== 'studied-before') return null
  return (
    <p className="mt-3 text-sm">
      Bạn đã biết một ít?{' '}
      <Link to={paths.placement} className="font-semibold text-blossom-700 underline">
        Làm bài kiểm tra xếp lớp
      </Link>{' '}
      để biết nên bắt đầu từ đâu.
    </p>
  )
}

function CurrentLessonSection() {
  const { nextUnit, nextLessonId, completedLessons } = useProgressOverview()
  const lesson = findLesson(nextLessonId ?? undefined)

  return (
    <Card as="section" aria-labelledby="current-lesson-heading" className="flex flex-col lg:col-span-2">
      <SectionHeading id="current-lesson-heading" title="Bài học đang học" />
      {nextUnit ? (
        <div className="flex flex-1 flex-col">
          <p className="text-sm text-ink-muted">
            {completedLessons === 0 ? 'Bạn chưa bắt đầu bài nào. Bài đầu tiên được đề xuất:' : 'Tiếp tục với bài học tiếp theo:'}
          </p>
          <div className="mt-3 rounded-2xl bg-mint-100 p-4 ring-1 ring-mint-200">
            <div className="flex flex-wrap items-center gap-2">
              <Tag className="bg-surface">
                {nextUnit.stage.label} · Bài {nextUnit.unit.order}
              </Tag>
              {!lesson && <StatusBadge status="coming-soon" />}
              {lesson && (
                <Tag className="bg-surface">
                  <Clock className="size-3.5" aria-hidden="true" />
                  {lesson.estimatedMinutes} phút
                </Tag>
              )}
            </div>
            <h3 className="mt-2 text-lg font-extrabold">{lesson ? lesson.title : nextUnit.unit.title}</h3>
            <p className="mt-1 text-sm text-ink-muted">{lesson ? lesson.objectiveVi : nextUnit.unit.description}</p>
          </div>
          {!lesson && <p className="mt-3 text-xs leading-relaxed text-ink-muted">Nội dung bài học này chưa có tài liệu nguồn.</p>}
          <PlacementHint />
          <div className="mt-auto flex flex-wrap gap-2 pt-4">
            {lesson ? (
              <ButtonLink to={paths.lesson(lesson.id)} size="sm">
                Học ngay
                <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
            ) : null}
            <ButtonLink to={paths.roadmapUnit(nextUnit.unit.id)} size="sm" variant={lesson ? 'secondary' : 'primary'}>
              Xem trên lộ trình
            </ButtonLink>
          </div>
        </div>
      ) : (
        <p className="text-sm text-ink-muted">Bạn đã hoàn thành tất cả các bài hiện có. Tuyệt vời!</p>
      )}
    </Card>
  )
}

interface Feature {
  to: string
  title: string
  description: string
  icon: LucideIcon
  accent: Accent
  status: FeatureStatus
}

const features: Feature[] = [
  { to: paths.learnModule('pinyin'), title: 'Pinyin Studio', description: 'Thanh mẫu, vận mẫu, quy tắc viết, thanh điệu và biến điệu.', icon: BookOpen, accent: 'blossom', status: 'available' },
  { to: paths.learnModule('numbers'), title: 'Số đếm', description: 'Số 0–99, số lớn, giờ, tuổi, tiền và ngày tháng.', icon: Calculator, accent: 'butter', status: 'available' },
  { to: paths.learnModule('hanzi'), title: 'Chữ Hán', description: 'Nét cơ bản, thứ tự viết, bộ thủ, luyện viết và chữ dễ nhầm.', icon: PenLine, accent: 'mint', status: 'available' },
  { to: paths.roadmap, title: 'Lộ trình học', description: 'Chặng 0 học được ngay; các chặng sau đang chuẩn bị.', icon: Route, accent: 'mint', status: 'available' },
  { to: paths.games, title: 'Trò chơi học tập', description: '7 trò: Tone Garden, Pinyin Lab, Number Dash, Character Match…', icon: Gamepad2, accent: 'lilac', status: 'available' },
  { to: paths.pet, title: 'Thú cưng Tiểu Ái', description: 'Bạn đồng hành mèo hoa luôn cổ vũ bạn.', icon: PawPrint, accent: 'butter', status: 'preview' },
  { to: paths.profile, title: 'Hồ sơ & mục tiêu', description: 'Đặt tên và mục tiêu học mỗi ngày.', icon: UserRound, accent: 'sky', status: 'available' },
]

function FeaturesSection() {
  return (
    <section aria-labelledby="features-heading">
      <SectionHeading id="features-heading" title="Chức năng nổi bật" description="Nhãn trạng thái cho biết phần nào đã dùng được và phần nào sắp ra mắt." />
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {features.map(({ to, title, description, icon: Icon, accent, status }) => (
          <li key={title}>
            <Link
              to={to}
              className="group flex h-full items-start gap-4 rounded-3xl bg-surface p-5 shadow-soft ring-1 ring-line/70 transition hover:-translate-y-0.5 hover:shadow-lift"
            >
              <span className={cn('grid size-12 shrink-0 place-items-center rounded-2xl', accentClasses[accent].icon)}>
                <Icon className="size-6" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-lg font-extrabold text-ink">{title}</span>
                  <StatusBadge status={status} />
                </span>
                <span className="mt-1 block text-sm text-ink-muted">{description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

function PetSection() {
  return (
    <Card as="section" aria-labelledby="pet-heading" className="overflow-hidden bg-gradient-to-br from-butter-100 via-surface to-blossom-100">
      <div className="flex flex-col items-center gap-6 md:flex-row">
        <MascotCompanion initialMessage="Bạn quay lại rồi! Mình nhớ bạn ghê 🌸" />
        <div className="text-center md:text-left">
          <h2 id="pet-heading" className="text-2xl font-extrabold">
            Khu vực thú cưng
          </h2>
          <p className="mt-2 max-w-lg text-[15px] leading-relaxed text-ink-muted">{tieuAi.promise}</p>
          <p className="mt-2 text-sm text-ink-muted">Trang phục, khu vườn và huy hiệu cho {tieuAi.name} sẽ ra mắt cùng hệ thống phần thưởng.</p>
          <ButtonLink to={paths.pet} variant="secondary" className="mt-4">
            Gặp {tieuAi.name}
            <ArrowRight className="size-4" aria-hidden="true" />
          </ButtonLink>
        </div>
      </div>
    </Card>
  )
}

function OnboardingBanner() {
  const location = useLocation()
  const kind = (location.state as { onboarding?: 'completed' | 'updated' } | null)?.onboarding
  const [dismissed, setDismissed] = useState(false)
  if (!kind || dismissed) return null
  return (
    <div role="status" className="flex animate-fade-up items-center gap-3 rounded-3xl bg-mint-100 p-4 ring-1 ring-mint-200">
      <TieuAi mood="cheer" animated={false} label={null} className="size-12 shrink-0" />
      <p className="flex-1 text-[15px] leading-snug text-ink">
        <span className="font-semibold text-mint-700">{kind === 'completed' ? 'Thiết lập hoàn tất!' : 'Đã cập nhật thiết lập.'}</span>{' '}
        {kind === 'completed' ? 'Chào mừng bạn đến với Bloomingo — hành trình bắt đầu từ đây.' : 'Bạn có thể xem lại trong Hồ sơ bất cứ lúc nào.'}
      </p>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="grid size-9 shrink-0 place-items-center rounded-full text-ink-muted hover:bg-surface hover:text-ink"
        aria-label="Đóng thông báo"
      >
        <X className="size-4" aria-hidden="true" />
      </button>
    </div>
  )
}

export function HomePage() {
  usePageTitle('Trang chủ')
  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <OnboardingBanner />
      <GreetingHero />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <ProgressSection />
        <CurrentLessonSection />
      </div>
      <FeaturesSection />
      <PetSection />
    </div>
  )
}
