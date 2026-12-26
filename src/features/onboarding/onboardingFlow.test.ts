import { describe, expect, it } from 'vitest'
import { createInitialState, onboardingDraftSchema, onboardingReducer, stepAt, toDraft, validateStep, type OnboardingAction, type OnboardingState } from './onboardingFlow'

const run = (actions: OnboardingAction[], start: OnboardingState = createInitialState()) => actions.reduce(onboardingReducer, start)

describe('onboarding flow', () => {
  it('starts on welcome with sensible defaults', () => {
    const s = createInitialState()
    expect(stepAt(s.stepIndex)).toBe('welcome')
    expect(s.answers).toEqual({ learningGoals: [], currentLevel: null, dailyStudyTime: 10, skipped: [] })
  })

  it('blocks continuing from goals/level without an answer and shows an error', () => {
    const atGoals = run([{ type: 'next' }])
    const blocked = onboardingReducer(atGoals, { type: 'next' })
    expect(stepAt(blocked.stepIndex)).toBe('goals')
    expect(blocked.error).toMatch(/ít nhất một mục tiêu/)
    // Answering clears the error and unblocks.
    const fixed = run([{ type: 'toggleGoal', goal: 'travel' }, { type: 'next' }], blocked)
    expect(fixed.error).toBeNull()
    expect(stepAt(fixed.stepIndex)).toBe('level')
    expect(validateStep('level', fixed.answers)).toMatch(/trình độ/)
  })

  it('supports multiple goals in a stable order and toggling off', () => {
    const s = run([{ type: 'toggleGoal', goal: 'work' }, { type: 'toggleGoal', goal: 'travel' }, { type: 'toggleGoal', goal: 'culture' }, { type: 'toggleGoal', goal: 'work' }])
    expect(s.answers.learningGoals).toEqual(['travel', 'culture'])
  })

  it('walks the whole flow and keeps answers when going back', () => {
    const s = run([
      { type: 'next' },
      { type: 'toggleGoal', goal: 'study' },
      { type: 'next' },
      { type: 'selectLevel', level: 'some-pinyin' },
      { type: 'next' },
      { type: 'selectDailyTime', minutes: 15 },
      { type: 'next' },
    ])
    expect(stepAt(s.stepIndex)).toBe('done')
    expect(onboardingReducer(s, { type: 'next' })).toBe(s) // cannot go past the end
    const back = run([{ type: 'back' }, { type: 'back' }], s)
    expect(stepAt(back.stepIndex)).toBe('level')
    expect(back.direction).toBe(-1)
    expect(back.answers).toMatchObject({ learningGoals: ['study'], currentLevel: 'some-pinyin', dailyStudyTime: 15 })
  })

  it('does not go back past welcome', () => {
    const s = createInitialState()
    expect(onboardingReducer(s, { type: 'back' })).toBe(s)
  })

  it('skips questions, clearing the answer and recording the skip', () => {
    const s = run([{ type: 'next' }, { type: 'toggleGoal', goal: 'travel' }, { type: 'skip' }, { type: 'skip' }, { type: 'skip' }])
    expect(stepAt(s.stepIndex)).toBe('done')
    expect(s.answers).toEqual({ learningGoals: [], currentLevel: null, dailyStudyTime: 10, skipped: ['goals', 'level'] })
  })

  it('answering a previously skipped question removes the skip flag', () => {
    const s = run([{ type: 'next' }, { type: 'skip' }, { type: 'goTo', step: 'goals' }, { type: 'toggleGoal', goal: 'work' }])
    expect(s.answers.skipped).toEqual([])
    expect(s.direction).toBe(-1)
  })

  it('ignores skip on welcome and done', () => {
    const s = createInitialState()
    expect(onboardingReducer(s, { type: 'skip' })).toBe(s)
    const done = createInitialState(undefined, 4)
    expect(onboardingReducer(done, { type: 'skip' })).toBe(done)
  })

  it('jumps to a step to edit an answer', () => {
    const s = run([{ type: 'goTo', step: 'daily' }])
    expect(stepAt(s.stepIndex)).toBe('daily')
  })

  it('clamps restored step indexes and round-trips drafts', () => {
    expect(createInitialState(undefined, 99).stepIndex).toBe(4)
    const s = run([{ type: 'next' }, { type: 'toggleGoal', goal: 'personal' }])
    const draft = onboardingDraftSchema.parse(JSON.parse(JSON.stringify(toDraft(s))))
    expect(createInitialState(draft.answers, draft.stepIndex).answers.learningGoals).toEqual(['personal'])
    expect(onboardingDraftSchema.safeParse({ ...draft, stepIndex: 9 }).success).toBe(false)
  })
})
