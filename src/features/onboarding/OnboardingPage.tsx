import { useEffect, useId, useReducer, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Sparkles, X } from 'lucide-react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { paths } from '@/app/navigation'
import { BlossomMark, Logo } from '@/components/brand/Logo'
import { TieuAi } from '@/components/mascot/TieuAi'
import { Button } from '@/components/ui/Button'
import { ProgressBar } from '@/components/ui/Progress'
import { onboardingMascotLines } from '@/data/onboarding/options'
import type { MascotMood } from '@/data/mascot/tieuAi'
import { useLearnerData } from '@/hooks/useLearnerData'
import { usePageTitle } from '@/hooks/usePageTitle'
import { cn } from '@/utils/cn'
import { onboardingDraftStore } from './onboardingDraft'
import {
  LAST_STEP_INDEX,
  ONBOARDING_STEPS,
  canSkipStep,
  createInitialState,
  onboardingReducer,
  stepAt,
  toDraft,
  type OnboardingState,
  type OnboardingStep,
} from './onboardingFlow'
import { DailyStep, DoneStep, GoalsStep, LevelStep, WelcomeStep } from './OnboardingSteps'

const stepLabels: Record<OnboardingStep, string> = {
  welcome: 'Chào mừng',
  goals: 'Mục tiêu',
  level: 'Trình độ',
  daily: 'Thời gian',
  done: 'Hoàn tất',
}

const stepScene: Record<OnboardingStep, { mood: MascotMood; gradient: string }> = {
  welcome: { mood: 'happy', gradient: 'from-blossom-200 via-blossom-100 to-lilac-100' },
  goals: { mood: 'cheer', gradient: 'from-sky-200 via-sky-100 to-lilac-100' },
  level: { mood: 'happy', gradient: 'from-mint-200 via-mint-100 to-butter-100' },
  daily: { mood: 'love', gradient: 'from-butter-200 via-butter-100 to-blossom-100' },
  done: { mood: 'cheer', gradient: 'from-lilac-200 via-blossom-100 to-mint-100' },
}

function mascotLine(state: OnboardingState): string {
  const step = stepAt(state.stepIndex)
  if (step === 'goals' && state.answers.learningGoals.length > 0) return onboardingMascotLines.goalsChosen(state.answers.learningGoals.length)
  return onboardingMascotLines[step]
}

function Scene({ state }: { state: OnboardingState }) {
  const step = stepAt(state.stepIndex)
  const scene = stepScene[step]
  return (
    <div className={cn('relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br px-6 py-6 transition-colors duration-500 md:py-10', scene.gradient)}>
      {/* Decorative floating blossoms */}
      <BlossomMark className="absolute left-[8%] top-[10%] size-8 animate-drift opacity-80" />
      <BlossomMark className="absolute right-[10%] top-[22%] size-5 animate-drift opacity-70 [animation-delay:-2s]" />
      <BlossomMark className="absolute bottom-[14%] left-[14%] size-6 animate-drift opacity-60 [animation-delay:-4s]" />
      <BlossomMark className="absolute bottom-[8%] right-[16%] hidden size-9 animate-drift opacity-70 [animation-delay:-1s] md:block" />

      <div
        key={`bubble-${step}-${state.answers.learningGoals.length > 0}`}
        className="relative z-10 mb-3 max-w-[18rem] animate-fade-up rounded-2xl bg-surface px-4 py-3 text-center text-sm font-medium leading-snug text-ink shadow-soft ring-1 ring-blossom-200 after:absolute after:-bottom-2 after:left-1/2 after:size-4 after:-translate-x-1/2 after:rotate-45 after:bg-surface sm:text-[15px]"
      >
        <p aria-live="polite">{mascotLine(state)}</p>
      </div>
      <div key={`mascot-${step}`} className="relative z-10 animate-pop">
        <TieuAi mood={scene.mood} className="size-28 sm:size-36 md:size-56" />
      </div>
    </div>
  )
}

function StepDots({ current }: { current: number }) {
  return (
    <ol className="hidden items-center gap-2 md:flex" aria-hidden="true">
      {ONBOARDING_STEPS.map((step, index) => (
        <li key={step} className="flex items-center gap-2">
          <span
            className={cn(
              'grid size-6 place-items-center rounded-full text-[11px] font-black transition',
              index < current && 'bg-blossom-400 text-ink',
              index === current && 'bg-blossom-600 text-white ring-4 ring-blossom-100',
              index > current && 'bg-cream-200 text-ink-muted',
            )}
          >
            {index + 1}
          </span>
          <span className={cn('text-xs font-semibold', index === current ? 'text-ink' : 'text-ink-muted')}>{stepLabels[step]}</span>
          {index < LAST_STEP_INDEX && <span className={cn('h-0.5 w-5 rounded-full', index < current ? 'bg-blossom-300' : 'bg-cream-200')} />}
        </li>
      ))}
    </ol>
  )
}

export function OnboardingPage() {
  usePageTitle('Chào mừng')
  const { profile, completeOnboarding } = useLearnerData()
  const [searchParams] = useSearchParams()
  const isRedo = searchParams.get('lam-lai') === '1'
  const navigate = useNavigate()
  const headingId = useId()
  const isFirstRender = useRef(true)
  const [saveFailed, setSaveFailed] = useState(false)

  const [state, dispatch] = useReducer(onboardingReducer, undefined, () => {
    if (isRedo) {
      return createInitialState({ learningGoals: profile.learningGoals, currentLevel: profile.currentLevel, dailyStudyTime: profile.dailyStudyTime })
    }
    const draft = onboardingDraftStore.load()
    return draft ? createInitialState(draft.answers, draft.stepIndex) : createInitialState({ dailyStudyTime: profile.dailyStudyTime })
  })

  const step = stepAt(state.stepIndex)
  // Decided once on entry: finishing the flow flips onboardingCompleted, and we must not redirect mid-finish.
  const [completedOnEntry] = useState(profile.onboardingCompleted)
  const alreadyDone = completedOnEntry && !isRedo

  // Persist in-progress answers so a reload resumes where the learner left off (first-time flow only).
  useEffect(() => {
    if (!isRedo && !alreadyDone) onboardingDraftStore.save(toDraft(state))
  }, [state, isRedo, alreadyDone])

  // Move focus to the new step's heading so keyboard and screen-reader users land in the right place.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    document.getElementById(headingId)?.focus()
  }, [state.stepIndex, headingId])

  if (alreadyDone) return <Navigate to={paths.home} replace />

  const finish = (force = false) => {
    const ok = completeOnboarding({
      learningGoals: state.answers.learningGoals,
      currentLevel: state.answers.currentLevel,
      dailyStudyTime: state.answers.dailyStudyTime,
    })
    if (!ok && !force) {
      setSaveFailed(true)
      return
    }
    onboardingDraftStore.clear()
    navigate(paths.home, { replace: true, state: { onboarding: isRedo ? 'updated' : 'completed' } })
  }

  const progressValue = (state.stepIndex / LAST_STEP_INDEX) * 100

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center justify-between gap-4 px-4 py-4 sm:px-8">
        <Logo size="sm" />
        <StepDots current={state.stepIndex} />
        {isRedo ? (
          <Link
            to={paths.profile}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold text-ink-muted hover:bg-cream-200 hover:text-ink"
          >
            <X className="size-4" aria-hidden="true" />
            Huỷ
          </Link>
        ) : (
          <span className="w-12" aria-hidden="true" />
        )}
      </header>

      <main className="flex flex-1 items-start justify-center px-4 pb-6 sm:px-8 md:items-center">
        <div className="w-full max-w-5xl overflow-hidden rounded-3xl bg-surface shadow-lift ring-1 ring-line/70 md:grid md:min-h-[600px] md:grid-cols-[5fr_7fr]">
          <Scene state={state} />

          <div className="flex flex-col p-5 sm:p-8 md:p-10">
            <div className="mb-6">
              <div className="mb-2 flex items-center justify-between text-xs font-semibold text-ink-muted">
                <span>
                  Bước {state.stepIndex + 1}/{ONBOARDING_STEPS.length} · {stepLabels[step]}
                </span>
                <span>{Math.round(progressValue)}%</span>
              </div>
              <ProgressBar value={progressValue} label="Tiến trình thiết lập" barClassName="bg-gradient-to-r from-blossom-400 to-lilac-300" />
            </div>

            <div
              key={state.stepIndex}
              className={cn('flex-1', state.direction === 1 ? 'animate-slide-in-right' : 'animate-slide-in-left')}
            >
              {step === 'welcome' && <WelcomeStep headingId={headingId} />}
              {step === 'goals' && (
                <GoalsStep headingId={headingId} selected={state.answers.learningGoals} onToggle={(goal) => dispatch({ type: 'toggleGoal', goal })} />
              )}
              {step === 'level' && (
                <LevelStep headingId={headingId} selected={state.answers.currentLevel} onSelect={(level) => dispatch({ type: 'selectLevel', level })} />
              )}
              {step === 'daily' && (
                <DailyStep headingId={headingId} selected={state.answers.dailyStudyTime} onSelect={(minutes) => dispatch({ type: 'selectDailyTime', minutes })} />
              )}
              {step === 'done' && <DoneStep headingId={headingId} answers={state.answers} onEdit={(target) => dispatch({ type: 'goTo', step: target })} />}
            </div>

            <div aria-live="assertive" className="min-h-6">
              {state.error && <p className="mt-4 rounded-xl bg-butter-100 px-3 py-2 text-sm font-medium text-butter-700 ring-1 ring-butter-200">{state.error}</p>}
              {saveFailed && (
                <div className="mt-4 rounded-xl bg-[#FBE9EB] px-3 py-2 text-sm text-[#8F2F3A] ring-1 ring-[#F2C4CA]">
                  <p className="font-semibold">Trình duyệt không cho phép lưu dữ liệu.</p>
                  <p>Thiết lập chỉ được giữ đến khi bạn tải lại trang.</p>
                  <button type="button" className="mt-1 font-semibold underline underline-offset-4" onClick={() => finish(true)}>
                    Vẫn vào Trang chủ
                  </button>
                </div>
              )}
            </div>

            <nav aria-label="Điều hướng thiết lập" className="mt-6 flex flex-wrap items-center gap-3 border-t border-line pt-5">
              {state.stepIndex > 0 ? (
                <Button variant="ghost" onClick={() => dispatch({ type: 'back' })}>
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  Quay lại
                </Button>
              ) : (
                !isRedo && (
                  <Button variant="ghost" onClick={() => finish()}>
                    Bỏ qua thiết lập
                  </Button>
                )
              )}
              <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
                {canSkipStep(step) && (
                  <Button variant="ghost" onClick={() => dispatch({ type: 'skip' })}>
                    Bỏ qua
                  </Button>
                )}
                {step === 'done' ? (
                  <Button size="lg" onClick={() => finish()}>
                    <Sparkles className="size-4" aria-hidden="true" />
                    {isRedo ? 'Lưu và về Trang chủ' : 'Bắt đầu hành trình'}
                  </Button>
                ) : (
                  <Button size="lg" onClick={() => dispatch({ type: 'next' })}>
                    {step === 'welcome' ? 'Bắt đầu' : 'Tiếp tục'}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Button>
                )}
              </div>
            </nav>
          </div>
        </div>
      </main>
    </div>
  )
}
