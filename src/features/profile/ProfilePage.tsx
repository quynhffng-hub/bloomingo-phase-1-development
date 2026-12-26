import { useId, useState, type FormEvent } from 'react'
import { CircleCheck, Compass, Database, Languages, Medal, RefreshCw, RotateCcw, Save, Settings2 } from 'lucide-react'
import { paths } from '@/app/navigation'
import { ButtonLink } from '@/components/ui/Button'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { SpeechSettings } from '@/features/practice/SpeechSettings'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { PageHeader } from '@/components/ui/PageHeader'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { TieuAi } from '@/components/mascot/TieuAi'
import { useLearnerData } from '@/hooks/useLearnerData'
import { usePageTitle } from '@/hooks/usePageTitle'
import { dailyStudyTimeLabels, DAILY_STUDY_TIME_OPTIONS, goalLabel, levelLabel } from '@/data/onboarding/options'
import { DISPLAY_NAME_MAX, normalizeDisplayName, type DailyGoal } from '@/services/profile/profile'
import { cn } from '@/utils/cn'


type SaveState = { kind: 'idle' } | { kind: 'saved' } | { kind: 'error' }

function ProfileForm() {
  const { profile, updateProfile } = useLearnerData()
  const nameId = useId()
  const nameHintId = useId()
  const [name, setName] = useState(profile.displayName)
  const [goal, setGoal] = useState<DailyGoal>(profile.dailyStudyTime)
  const [saveState, setSaveState] = useState<SaveState>({ kind: 'idle' })

  const dirty = normalizeDisplayName(name) !== profile.displayName || goal !== profile.dailyStudyTime

  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    const ok = updateProfile({ displayName: name, dailyStudyTime: goal })
    setSaveState(ok ? { kind: 'saved' } : { kind: 'error' })
  }

  const initial = (profile.displayName || 'B').charAt(0).toUpperCase()

  return (
    <Card as="section" aria-labelledby="me-heading" padding="lg" className="lg:col-span-3">
      <div className="flex items-center gap-4">
        <span className="grid size-16 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blossom-200 to-lilac-200 font-display text-2xl font-black text-ink ring-4 ring-surface shadow-soft" aria-hidden="true">
          {initial}
        </span>
        <div>
          <h2 id="me-heading" className="text-2xl font-extrabold">
            {profile.displayName || 'Người học Bloomingo'}
          </h2>
          <p className="text-sm text-ink-muted">Hồ sơ cục bộ — không cần đăng nhập</p>
        </div>
      </div>

      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-6" noValidate>
        <div>
          <label htmlFor={nameId} className="block text-sm font-semibold">
            Tên hiển thị
          </label>
          <input
            id={nameId}
            type="text"
            value={name}
            maxLength={DISPLAY_NAME_MAX}
            autoComplete="nickname"
            placeholder="Ví dụ: Lan"
            aria-describedby={nameHintId}
            onChange={(e) => {
              setName(e.target.value)
              setSaveState({ kind: 'idle' })
            }}
            className="mt-2 h-12 w-full rounded-2xl bg-cream px-4 text-base text-ink ring-1 ring-line transition placeholder:text-ink-muted/70 focus:bg-surface focus:outline-none focus:ring-2 focus:ring-lilac-600"
          />
          <p id={nameHintId} className="mt-1.5 flex justify-between text-xs text-ink-muted">
            <span>Dùng để chào bạn trên Trang chủ. Có thể để trống.</span>
            <span aria-hidden="true">
              {name.length}/{DISPLAY_NAME_MAX}
            </span>
          </p>
        </div>

        <fieldset>
          <legend className="text-sm font-semibold">Mục tiêu học mỗi ngày</legend>
          <div className="mt-2 grid grid-cols-3 gap-2 sm:gap-3">
            {DAILY_STUDY_TIME_OPTIONS.map((minutes) => {
              const selected = goal === minutes
              return (
                <label
                  key={minutes}
                  className={cn(
                    'relative flex cursor-pointer flex-col items-center rounded-2xl px-2 py-3 text-center ring-1 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-lilac-600',
                    selected ? 'bg-blossom-100 ring-2 ring-blossom-400' : 'bg-cream ring-line hover:ring-blossom-300',
                  )}
                >
                  <input
                    type="radio"
                    name="daily-goal"
                    value={minutes}
                    checked={selected}
                    onChange={() => {
                      setGoal(minutes)
                      setSaveState({ kind: 'idle' })
                    }}
                    className="sr-only"
                  />
                  <span className="font-display text-2xl font-black">{minutes}</span>
                  <span className="text-xs font-semibold text-ink-muted">phút · {dailyStudyTimeLabels[minutes].label}</span>
                  {selected && <CircleCheck className="absolute right-2 top-2 size-4 text-blossom-600" aria-hidden="true" />}
                </label>
              )
            })}
          </div>
          <p className="mt-1.5 text-xs text-ink-muted">Mục tiêu chỉ để tham khảo — không có hình phạt nếu bạn chưa đạt.</p>
        </fieldset>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={!dirty}>
            <Save className="size-4" aria-hidden="true" />
            Lưu thay đổi
          </Button>
          <p aria-live="polite" className="text-sm font-medium">
            {saveState.kind === 'saved' && !dirty && (
              <span className="inline-flex items-center gap-1 text-mint-700">
                <CircleCheck className="size-4" aria-hidden="true" />
                Đã lưu trên trình duyệt này
              </span>
            )}
            {saveState.kind === 'error' && <span className="text-[#B5434F]">Trình duyệt không cho phép lưu dữ liệu. Thay đổi chỉ giữ đến khi tải lại trang.</span>}
          </p>
        </div>
      </form>
    </Card>
  )
}

function LearningSetupCard() {
  const { profile } = useLearnerData()
  const rows = [
    { label: 'Mục tiêu', value: profile.learningGoals.length > 0 ? profile.learningGoals.map(goalLabel).join(', ') : 'Chưa chọn' },
    { label: 'Trình độ', value: profile.currentLevel ? levelLabel(profile.currentLevel) : 'Chưa chọn' },
    { label: 'Thời gian mỗi ngày', value: `${profile.dailyStudyTime} phút` },
  ]
  return (
    <Card as="section" aria-labelledby="setup-heading" className="flex flex-col lg:col-span-2">
      <h2 id="setup-heading" className="flex items-center gap-2 text-xl font-extrabold">
        <Compass className="size-5 text-mint-700" aria-hidden="true" />
        Thiết lập học tập
      </h2>
      <dl className="mt-4 flex flex-col gap-3 text-sm">
        {rows.map(({ label, value }) => (
          <div key={label} className="rounded-2xl bg-cream px-4 py-3 ring-1 ring-line">
            <dt className="text-xs font-semibold text-ink-muted">{label}</dt>
            <dd className="mt-0.5 font-semibold text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      <ButtonLink to={paths.onboardingRedo} variant="soft" className="mt-5 self-start">
        <RefreshCw className="size-4" aria-hidden="true" />
        Thực hiện lại thiết lập
      </ButtonLink>
    </Card>
  )
}

function VoiceSetting() {
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-cream px-4 py-3 ring-1 ring-line">
      <dt className="font-semibold">Giọng đọc tiếng Trung</dt>
      <dd>
        <SpeechSettings />
      </dd>
    </div>
  )
}

function SettingsCard() {
  return (
    <Card as="section" aria-labelledby="settings-heading" className="lg:col-span-2">
      <h2 id="settings-heading" className="flex items-center gap-2 text-xl font-extrabold">
        <Settings2 className="size-5 text-lilac-700" aria-hidden="true" />
        Cài đặt học tập
      </h2>
      <dl className="mt-4 flex flex-col gap-3 text-sm">
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-cream px-4 py-3 ring-1 ring-line">
          <dt className="flex items-center gap-2 font-semibold">
            <Languages className="size-4 text-ink-muted" aria-hidden="true" />
            Ngôn ngữ giao diện
          </dt>
          <dd className="text-ink-muted">Tiếng Việt</dd>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-cream px-4 py-3 ring-1 ring-line">
          <dt className="font-semibold">Chữ Hán giản thể</dt>
          <dd className="inline-flex items-center gap-1 font-semibold text-mint-700">
            <CircleCheck className="size-4" aria-hidden="true" />
            Đang dùng
          </dd>
        </div>
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-cream px-4 py-3 ring-1 ring-line">
          <dt className="font-semibold">Chữ Hán phồn thể</dt>
          <dd>
            <StatusBadge status="coming-soon" />
          </dd>
        </div>
        <VoiceSetting />
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-cream px-4 py-3 ring-1 ring-line">
          <dt className="font-semibold">Âm thanh & hiệu ứng</dt>
          <dd>
            <StatusBadge status="coming-soon" />
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-xs text-ink-muted">Hiệu ứng chuyển động tự giảm nếu thiết bị của bạn bật chế độ “giảm chuyển động”.</p>
    </Card>
  )
}

function AchievementsCard() {
  return (
    <Card as="section" aria-labelledby="achievements-heading" className="lg:col-span-5">
      <h2 id="achievements-heading" className="flex items-center gap-2 text-xl font-extrabold">
        <Medal className="size-5 text-butter-700" aria-hidden="true" />
        Thành tích
      </h2>
      <div className="mt-4 flex flex-col items-center rounded-2xl bg-cream px-4 py-6 text-center ring-1 ring-dashed ring-line">
        <TieuAi mood="sleepy" animated={false} className="size-20" label={null} />
        <p className="mt-2 font-semibold">Chưa có huy hiệu nào</p>
        <p className="mt-1 text-sm text-ink-muted">Huy hiệu sẽ xuất hiện khi bạn hoàn thành bài học, sau khi hệ thống phần thưởng ra mắt.</p>
      </div>
    </Card>
  )
}

function DataCard() {
  const { resetAllData } = useLearnerData()
  const [confirmOpen, setConfirmOpen] = useState(false)

  return (
    <Card as="section" aria-labelledby="data-heading" className="lg:col-span-3">
      <h2 id="data-heading" className="flex items-center gap-2 text-xl font-extrabold">
        <Database className="size-5 text-sky-700" aria-hidden="true" />
        Dữ liệu & quyền riêng tư
      </h2>
      <ul className="mt-4 flex list-disc flex-col gap-1.5 pl-5 text-sm leading-relaxed text-ink">
        <li>Tên hiển thị, câu trả lời thiết lập (mục tiêu, trình độ, thời gian học) và tiến độ học chỉ được lưu trong trình duyệt trên thiết bị này (localStorage).</li>
        <li>Bloomingo chưa có tài khoản hay đồng bộ đám mây; dữ liệu không được gửi đi đâu.</li>
        <li>Xoá dữ liệu trình duyệt hoặc dùng thiết bị khác sẽ bắt đầu lại từ đầu.</li>
      </ul>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={() => setConfirmOpen(true)}>
          <RotateCcw className="size-4" aria-hidden="true" />
          Đặt lại toàn bộ dữ liệu
        </Button>
      </div>
      <ConfirmDialog
        open={confirmOpen}
        title="Đặt lại toàn bộ dữ liệu?"
        description="Tên hiển thị, thiết lập học tập và tiến độ học trên trình duyệt này sẽ bị xoá, rồi bạn sẽ quay lại màn hình chào mừng. Bạn không thể hoàn tác thao tác này."
        confirmLabel="Xoá và đặt lại"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          resetAllData()
          setConfirmOpen(false)
        }}
      />
    </Card>
  )
}

export function ProfilePage() {
  usePageTitle('Hồ sơ')
  const { dataVersion } = useLearnerData()
  return (
    <div className="flex flex-col gap-6">
      <PageHeader eyebrow="Hồ sơ" title="Hồ sơ của bạn" description="Cá nhân hoá trải nghiệm học. Mọi thứ được lưu ngay trên thiết bị của bạn." />
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Remount the form after a reset so its fields show the fresh defaults. */}
        <ProfileForm key={dataVersion} />
        <LearningSetupCard />
        <SettingsCard />
        <DataCard />
        <AchievementsCard />
      </div>
    </div>
  )
}
