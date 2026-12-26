import { describe, expect, it } from 'vitest'
import { createDefaultProfile, DISPLAY_NAME_MAX, localProfileRepository, normalizeDisplayName, PROFILE_STORAGE_KEY } from './profile'

describe('normalizeDisplayName', () => {
  it('trims, collapses whitespace and limits length', () => {
    expect(normalizeDisplayName('   Lan   Anh  ')).toBe('Lan Anh')
    expect(normalizeDisplayName('a'.repeat(50))).toHaveLength(DISPLAY_NAME_MAX)
  })
})

describe('localProfileRepository', () => {
  it('round-trips a valid profile with onboarding answers', () => {
    const profile = {
      ...createDefaultProfile(new Date('2026-01-01')),
      displayName: 'Minh',
      dailyStudyTime: 15 as const,
      learningGoals: ['travel' as const, 'work' as const],
      currentLevel: 'new' as const,
      onboardingCompleted: true,
      onboardingCompletedAt: '2026-01-01T00:00:00.000Z',
    }
    expect(localProfileRepository.save(profile)).toBe(true)
    expect(localProfileRepository.load()).toEqual(profile)
  })

  it('returns null for missing, corrupt or invalid data', () => {
    expect(localProfileRepository.load()).toBeNull()
    window.localStorage.setItem(PROFILE_STORAGE_KEY, '{not json')
    expect(localProfileRepository.load()).toBeNull()
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify({ ...createDefaultProfile(), dailyStudyTime: 7 }))
    expect(localProfileRepository.load()).toBeNull()
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify({ ...createDefaultProfile(), learningGoals: ['astronaut'] }))
    expect(localProfileRepository.load()).toBeNull()
  })

  it('migrates a phase-1 (v1) profile without losing the name or goal', () => {
    window.localStorage.setItem(
      PROFILE_STORAGE_KEY,
      JSON.stringify({ version: 1, displayName: 'Lan', dailyGoalMinutes: 5, interfaceLanguage: 'vi', script: 'simplified', createdAt: '2026-01-01' }),
    )
    expect(localProfileRepository.load()).toMatchObject({
      version: 2,
      displayName: 'Lan',
      dailyStudyTime: 5,
      learningGoals: [],
      currentLevel: null,
      onboardingCompleted: false,
    })
  })

  it('clears stored data', () => {
    localProfileRepository.save(createDefaultProfile())
    localProfileRepository.clear()
    expect(localProfileRepository.load()).toBeNull()
  })
})
