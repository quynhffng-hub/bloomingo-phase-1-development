import type { ReactNode } from 'react'
import { BookOpen, Check, Clock, Gamepad2, PawPrint, Pencil, Route } from 'lucide-react'
import {
  DAILY_STUDY_TIME_OPTIONS,
  dailyStudyTimeLabels,
  goalLabel,
  learningGoalOptions,
  levelLabel,
  levelOptions,
  startingPointNote,
  type DailyStudyTime,
  type LearningGoalId,
  type LevelId,
} from '@/data/onboarding/options'
import { curriculumStages } from '@/data/curriculum/stages'
import { accentClasses } from '@/utils/accent'
import { cn } from '@/utils/cn'
import type { OnboardingAnswers, OnboardingStep } from './onboardingFlow'
import { goalIcons, levelIcons } from './onboardingIcons'

const optionBase =
  'group relative flex cursor-pointer items-start gap-3 rounded-2xl p-4 text-left ring-1 transition duration-150 ' +
  'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-lilac-600 hover:-translate-y-0.5'

function SelectedMark({ selected, shape }: { selected: boolean; shape: 'box' | 'dot' }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'ml-auto grid size-6 shrink-0 place-items-center ring-2 transition',
        shape === 'box' ? 'rounded-lg' : 'rounded-full',
        selected ? 'bg-blossom-600 text-white ring-blossom-600' : 'bg-surface ring-line group-hover:ring-blossom-300',
      )}
    >
      {selected && <Check className="size-4" strokeWidth={3} />}
    </span>
  )
}

export function StepHeading({ title, description, id }: { title: string; description: ReactNode; id: string }) {
  return (
    <div>
      <h1 id={id} tabIndex={-1} className="text-2xl font-black tracking-tight outline-none sm:text-3xl">
        {title}
      </h1>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{description}</p>
    </div>
  )
}

export function WelcomeStep({ headingId }: { headingId: string }) {
  const highlights = [
    { icon: BookOpen, text: 'Học từ Pinyin, thanh điệu đến chữ Hán — từng bước nhỏ', accent: 'blossom' as const },
    { icon: Gamepad2, text: 'Luyện tập bằng trò chơi gắn với bài học', accent: 'lilac' as const },
    { icon: PawPrint, text: 'Tiểu Ái đồng hành và cổ vũ, không bao giờ trách phạt', accent: 'butter' as const },
  ]
  return (
    <div className="flex flex-col gap-6">
      <StepHeading
        id={headingId}
        title="Chào mừng đến với Bloomingo!"
        description="Học tiếng Trung, nở hoa mỗi ngày. Trả lời 3 câu hỏi ngắn để Bloomingo hiểu bạn hơn — bạn có thể bỏ qua bất kỳ câu nào."
      />
      <ul className="flex flex-col gap-3">
        {highlights.map(({ icon: Icon, text, accent }) => (
          <li key={text} className="flex items-center gap-3 rounded-2xl bg-cream px-4 py-3 ring-1 ring-line">
            <span className={cn('grid size-10 shrink-0 place-items-center rounded-xl', accentClasses[accent].icon)}>
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="text-[15px] font-medium">{text}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs leading-relaxed text-ink-muted">
        Không cần tạo tài khoản. Câu trả lời chỉ được lưu trên trình duyệt này và bạn có thể làm lại bất cứ lúc nào trong Hồ sơ.
      </p>
    </div>
  )
}

export function GoalsStep({ headingId, selected, onToggle }: { headingId: string; selected: LearningGoalId[]; onToggle: (id: LearningGoalId) => void }) {
  return (
    <fieldset className="flex flex-col gap-5">
      <legend className="contents">
        <StepHeading id={headingId} title="Bạn học tiếng Trung để làm gì?" description="Chọn một hoặc nhiều mục tiêu." />
      </legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {learningGoalOptions.map((option) => {
          const Icon = goalIcons[option.icon]
          const isSelected = selected.includes(option.id)
          return (
            <label
              key={option.id}
              className={cn(optionBase, isSelected ? cn(accentClasses[option.accent].soft, 'ring-2 ring-blossom-400') : 'bg-surface ring-line hover:ring-blossom-300')}
            >
              <input type="checkbox" className="sr-only" checked={isSelected} onChange={() => onToggle(option.id)} />
              <span className={cn('grid size-11 shrink-0 place-items-center rounded-xl', accentClasses[option.accent].icon)}>
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 pr-7">
                <span className="block font-display text-base font-extrabold text-ink">{option.label}</span>
                <span className="mt-0.5 block text-sm leading-snug text-ink-muted">{option.description}</span>
              </span>
              <span className="absolute right-3 top-3">
                <SelectedMark selected={isSelected} shape="box" />
              </span>
            </label>
          )
        })}
      </div>
      <p className="text-sm text-ink-muted" aria-live="polite">
        Đã chọn {selected.length} mục tiêu
      </p>
    </fieldset>
  )
}

export function LevelStep({ headingId, selected, onSelect }: { headingId: string; selected: LevelId | null; onSelect: (id: LevelId) => void }) {
  return (
    <fieldset className="flex flex-col gap-5">
      <legend className="contents">
        <StepHeading id={headingId} title="Trình độ hiện tại của bạn?" description="Chọn mô tả gần với bạn nhất." />
      </legend>
      <div className="flex flex-col gap-3">
        {levelOptions.map((option, index) => {
          const Icon = levelIcons[option.icon]
          const isSelected = selected === option.id
          return (
            <label
              key={option.id}
              className={cn(optionBase, 'items-center', isSelected ? cn(accentClasses[option.accent].soft, 'ring-2 ring-blossom-400') : 'bg-surface ring-line hover:ring-blossom-300')}
            >
              <input type="radio" name="current-level" className="sr-only" checked={isSelected} onChange={() => onSelect(option.id)} />
              <span className={cn('grid size-12 shrink-0 place-items-center rounded-xl', accentClasses[option.accent].icon)}>
                <Icon className={cn(index === 0 ? 'size-5' : index === 1 ? 'size-6' : 'size-7')} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-base font-extrabold text-ink">{option.label}</span>
                <span className="mt-0.5 block text-sm leading-snug text-ink-muted">{option.description}</span>
              </span>
              <SelectedMark selected={isSelected} shape="dot" />
            </label>
          )
        })}
      </div>
      <p className="rounded-2xl bg-lilac-100 p-3 text-sm leading-relaxed text-ink ring-1 ring-lilac-200">
        Đây là ước lượng của bạn, không phải bài kiểm tra trình độ. Phần nền tảng luôn mở cho mọi người.
      </p>
    </fieldset>
  )
}

export function DailyStep({ headingId, selected, onSelect }: { headingId: string; selected: DailyStudyTime; onSelect: (m: DailyStudyTime) => void }) {
  return (
    <fieldset className="flex flex-col gap-5">
      <legend className="contents">
        <StepHeading id={headingId} title="Mỗi ngày bạn muốn học bao lâu?" description="Bạn có thể đổi lại bất cứ lúc nào trong Hồ sơ." />
      </legend>
      <div className="grid gap-3 sm:grid-cols-3">
        {DAILY_STUDY_TIME_OPTIONS.map((minutes) => {
          const isSelected = selected === minutes
          const { label, description } = dailyStudyTimeLabels[minutes]
          return (
            <label
              key={minutes}
              className={cn(
                optionBase,
                'flex-row items-center sm:flex-col sm:items-center sm:py-6 sm:text-center',
                isSelected ? 'bg-blossom-100 ring-2 ring-blossom-400' : 'bg-surface ring-line hover:ring-blossom-300',
              )}
            >
              <input type="radio" name="daily-study-time" className="sr-only" checked={isSelected} onChange={() => onSelect(minutes)} />
              <span className="grid size-14 shrink-0 place-items-center rounded-full bg-surface font-display text-2xl font-black text-blossom-700 shadow-soft ring-1 ring-blossom-200">
                {minutes}
              </span>
              <span className="min-w-0 sm:mt-2">
                <span className="block font-display text-base font-extrabold text-ink">
                  {minutes} phút · {label}
                </span>
                <span className="mt-0.5 block text-sm leading-snug text-ink-muted">{description}</span>
              </span>
              <span className="ml-auto sm:absolute sm:right-3 sm:top-3 sm:ml-0">
                <SelectedMark selected={isSelected} shape="dot" />
              </span>
            </label>
          )
        })}
      </div>
      <p className="flex items-center gap-2 text-sm text-ink-muted">
        <Clock className="size-4 shrink-0" aria-hidden="true" />
        Mục tiêu chỉ để tham khảo — bỏ lỡ một ngày cũng không mất tiến độ.
      </p>
    </fieldset>
  )
}

function SummaryRow({ label, value, muted, onEdit }: { label: string; value: string; muted?: boolean; onEdit: () => void }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-cream px-4 py-3 ring-1 ring-line">
      <div className="min-w-0 flex-1">
        <dt className="text-xs font-semibold text-ink-muted">{label}</dt>
        <dd className={cn('mt-0.5 font-semibold', muted ? 'text-ink-muted' : 'text-ink')}>{value}</dd>
      </div>
      <button
        type="button"
        onClick={onEdit}
        aria-label={`Sửa ${label.toLowerCase()}`}
        className="inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold text-blossom-700 hover:bg-blossom-100"
      >
        <Pencil className="size-3.5" aria-hidden="true" />
        Sửa
      </button>
    </div>
  )
}

export function DoneStep({ headingId, answers, onEdit }: { headingId: string; answers: OnboardingAnswers; onEdit: (step: OnboardingStep) => void }) {
  const firstStage = curriculumStages[0]
  const goalsText = answers.learningGoals.length > 0 ? answers.learningGoals.map(goalLabel).join(', ') : answers.skipped.includes('goals') ? 'Đã bỏ qua' : 'Chưa chọn'
  const levelText = answers.currentLevel ? levelLabel(answers.currentLevel) : answers.skipped.includes('level') ? 'Đã bỏ qua' : 'Chưa chọn'

  return (
    <div className="flex flex-col gap-5">
      <StepHeading id={headingId} title="Mọi thứ đã sẵn sàng!" description="Kiểm tra lại lựa chọn của bạn. Bấm “Sửa” để thay đổi câu trả lời." />
      <dl className="flex flex-col gap-2">
        <SummaryRow label="Mục tiêu" value={goalsText} muted={answers.learningGoals.length === 0} onEdit={() => onEdit('goals')} />
        <SummaryRow label="Trình độ" value={levelText} muted={!answers.currentLevel} onEdit={() => onEdit('level')} />
        <SummaryRow
          label="Thời gian mỗi ngày"
          value={`${answers.dailyStudyTime} phút · ${dailyStudyTimeLabels[answers.dailyStudyTime].label}`}
          onEdit={() => onEdit('daily')}
        />
      </dl>
      {firstStage && (
        <div className="flex gap-3 rounded-2xl bg-mint-100 p-4 ring-1 ring-mint-200">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-mint-200 text-mint-700">
            <Route className="size-5" aria-hidden="true" />
          </span>
          <div className="text-sm leading-relaxed">
            <p className="font-semibold text-mint-700">
              Điểm bắt đầu gợi ý: {firstStage.label} · {firstStage.title}
            </p>
            <p className="mt-0.5 text-ink">{startingPointNote(answers.currentLevel)}</p>
          </div>
        </div>
      )}
    </div>
  )
}
