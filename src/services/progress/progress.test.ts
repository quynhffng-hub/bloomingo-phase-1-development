import { describe, expect, it } from 'vitest'
import type { CurriculumStage } from '@/data/curriculum/schema'
import { curriculumStages } from '@/data/curriculum/stages'
import { computeProgressOverview, createEmptyProgress, dueReviewIds, getStageAccess, getUnitState, localProgressRepository, recordLessonCompletion, recordPracticeSession, recordReview, REVIEW_INTERVAL_DAYS, type LearningProgress } from './progress'

const stages: CurriculumStage[] = [
  {
    id: 'a',
    order: 0,
    label: 'A',
    title: 'A',
    goal: 'g',
    topics: [],
    units: [
      { id: 'a2', order: 2, title: 'A2', description: 'd', lessonIds: ['l3'] },
      { id: 'a1', order: 1, title: 'A1', description: 'd', lessonIds: ['l1', 'l2'] },
    ],
  },
  { id: 'b', order: 1, label: 'B', title: 'B', goal: 'g', topics: [], units: [{ id: 'b1', order: 1, title: 'B1', description: 'd', lessonIds: [] }] },
  { id: 'c', order: 2, label: 'C', title: 'C', goal: 'g', topics: [], units: [] },
]

const withLessons = (ids: string[], xp = 0): LearningProgress => ({ ...createEmptyProgress(), completedLessonIds: ids, xp })

describe('getUnitState', () => {
  const unit = stages[0]!.units[1]!
  it('marks units without lessons as content-pending', () => {
    expect(getUnitState(stages[1]!.units[0]!, withLessons(['x']))).toBe('content-pending')
  })
  it('tracks not-started, in-progress and completed', () => {
    expect(getUnitState(unit, withLessons([]))).toBe('not-started')
    expect(getUnitState(unit, withLessons(['l1']))).toBe('in-progress')
    expect(getUnitState(unit, withLessons(['l1', 'l2']))).toBe('completed')
  })
})

describe('computeProgressOverview', () => {
  it('reports zero without dividing by zero when nothing is available', () => {
    const empty: CurriculumStage[] = [{ ...stages[1]!, units: [{ ...stages[1]!.units[0]! }] }]
    const overview = computeProgressOverview(empty, createEmptyProgress())
    expect(overview.availableLessons).toBe(0)
    expect(overview.percent).toBe(0)
    expect(overview.nextLessonId).toBeNull()
  })

  it('recommends the first learnable lesson of the real curriculum, skipping units without source content', () => {
    const overview = computeProgressOverview(curriculumStages, createEmptyProgress())
    expect(overview.availableLessons).toBe(352)
    expect(overview.nextUnit?.unit.id).toBe('s0-u1')
    expect(overview.nextLessonId).toBe('s0-u1-l1')
    const after = computeProgressOverview(curriculumStages, withLessons(['s0-u1-l1']))
    expect(after.nextLessonId).toBe('s0-u2-l1')
    // 1 of 352 lessons rounds to 0 %; 3 of 352 rounds to 1 %.
    expect(after.percent).toBe(0)
    expect(computeProgressOverview(curriculumStages, withLessons(['s0-u1-l1', 's0-u2-l1', 's0-u3-l1'])).percent).toBe(1)
  })

  it('computes percent from real lesson ids and ignores unknown ids', () => {
    const overview = computeProgressOverview(stages, withLessons(['l1', 'unknown'], 30))
    expect(overview.availableLessons).toBe(3)
    expect(overview.completedLessons).toBe(1)
    expect(overview.percent).toBe(33)
    expect(overview.xp).toBe(30)
  })

  it('recommends the first incomplete unit in order', () => {
    expect(computeProgressOverview(stages, withLessons([])).nextUnit?.unit.id).toBe('a1')
    expect(computeProgressOverview(stages, withLessons(['l1', 'l2'])).nextUnit?.unit.id).toBe('a2')
    const done = computeProgressOverview(stages, withLessons(['l1', 'l2', 'l3']))
    expect(done.completedUnits).toBe(2)
    expect(done.nextUnit?.unit.id).toBe('b1')
  })
})

describe('getStageAccess', () => {
  it('always opens the first stage', () => {
    expect(getStageAccess(stages, 'a', createEmptyProgress()).unlocked).toBe(true)
  })
  it('locks the next stage until the previous one is complete', () => {
    expect(getStageAccess(stages, 'b', withLessons(['l1']))).toEqual({ unlocked: false, reason: 'previous-stage-incomplete' })
    expect(getStageAccess(stages, 'b', withLessons(['l1', 'l2', 'l3']))).toEqual({ unlocked: true })
  })
  it('never unlocks after a stage whose content does not exist yet', () => {
    expect(getStageAccess(stages, 'c', withLessons(['l1', 'l2', 'l3']))).toEqual({ unlocked: false, reason: 'previous-stage-content-pending' })
  })
  it('treats unknown stages as locked', () => {
    expect(getStageAccess(stages, 'zzz', createEmptyProgress()).unlocked).toBe(false)
  })
})

describe('curriculum data', () => {
  it('has unique, ordered stage and unit ids', () => {
    const ids = curriculumStages.flatMap((s) => [s.id, ...s.units.map((u) => u.id)])
    expect(new Set(ids).size).toBe(ids.length)
    expect(curriculumStages.map((s) => s.order)).toEqual([0, 1, 2, 3, 4, 5, 6])
  })
})

describe('recordLessonCompletion', () => {
  const at = new Date('2026-12-01T10:00:00Z')
  it('awards XP only on the first completion and keeps the best score', () => {
    const first = recordLessonCompletion(createEmptyProgress(), 'l1', { correct: 3, total: 4 }, 10, at)
    expect(first).toMatchObject({ xpGained: 10, firstCompletion: true })
    expect(first.progress.completedLessonIds).toEqual(['l1'])
    expect(first.progress.lessonResults.l1).toMatchObject({ attempts: 1, bestScore: 0.75, lastScore: 0.75 })

    const again = recordLessonCompletion(first.progress, 'l1', { correct: 1, total: 4 }, 10, at)
    expect(again).toMatchObject({ xpGained: 0, firstCompletion: false })
    expect(again.progress.xp).toBe(10)
    expect(again.progress.completedLessonIds).toEqual(['l1'])
    expect(again.progress.lessonResults.l1).toMatchObject({ attempts: 2, bestScore: 0.75, lastScore: 0.25 })
  })

  it('treats a lesson without questions as fully scored', () => {
    expect(recordLessonCompletion(createEmptyProgress(), 'l2', { correct: 0, total: 0 }, 10, at).progress.lessonResults.l2?.bestScore).toBe(1)
  })
})

describe('localProgressRepository', () => {
  it('migrates phase-1 progress (v1) without losing XP or completed lessons', () => {
    window.localStorage.setItem('bloomingo.progress.v1', JSON.stringify({ version: 1, completedLessonIds: ['a'], xp: 20, learnedWordIds: [] }))
    expect(localProgressRepository.load()).toEqual({ version: 2, completedLessonIds: ['a'], xp: 20, learnedWordIds: [], lessonResults: {}, practice: {}, reviews: {}, placement: null, reviewLaterIds: [] })
  })
})

describe('recordPracticeSession', () => {
  it('counts sessions, keeps the best score and never touches XP or lessons', async () => {
    const { recordPracticeSession } = await import('./progress')
    const p1 = recordPracticeSession(createEmptyProgress(), 'numbers', { correct: 6, total: 8 }, new Date('2026-12-01'))
    const p2 = recordPracticeSession(p1, 'numbers', { correct: 2, total: 8 }, new Date('2026-12-02'))
    expect(p2.practice.numbers).toMatchObject({ sessions: 2, bestScore: 0.75, lastScore: 0.25 })
    expect(p2.xp).toBe(0)
    expect(p2.completedLessonIds).toEqual([])
  })
})

describe('spaced review (Leitner)', () => {
  const day = 86_400_000
  const t0 = new Date('2026-12-02T08:00:00Z')

  it('schedules newly learned items for review the next day, once', () => {
    let p = recordPracticeSession(createEmptyProgress(), 'vocabulary', { correct: 1, total: 1 }, t0, ['vocab:手机'])
    expect(p.reviews['vocab:手机']).toMatchObject({ box: 1, due: new Date(t0.getTime() + day).toISOString() })
    p = recordPracticeSession(p, 'vocabulary', { correct: 1, total: 1 }, new Date(t0.getTime() + 5 * day), ['vocab:手机'])
    expect(p.reviews['vocab:手机']!.due).toBe(new Date(t0.getTime() + day).toISOString())
    expect(dueReviewIds(p, t0)).toEqual([])
    expect(dueReviewIds(p, new Date(t0.getTime() + day))).toEqual(['vocab:手机'])
  })

  it('moves up a box when remembered and back to box 1 when forgotten; never awards XP', () => {
    let p = recordPracticeSession(createEmptyProgress(), 'hanzi', { correct: 1, total: 1 }, t0, ['hanzi:人'])
    const t1 = new Date(t0.getTime() + day)
    p = recordReview(p, 'hanzi:人', true, t1)
    expect(p.reviews['hanzi:人']).toMatchObject({ box: 2, correct: 1, due: new Date(t1.getTime() + REVIEW_INTERVAL_DAYS[2]! * day).toISOString() })
    p = recordReview(p, 'hanzi:人', true, t1)
    p = recordReview(p, 'hanzi:人', true, t1)
    p = recordReview(p, 'hanzi:人', true, t1)
    expect(p.reviews['hanzi:人']!.box).toBe(5)
    p = recordReview(p, 'hanzi:人', false, t1)
    expect(p.reviews['hanzi:人']).toMatchObject({ box: 1, wrong: 1, due: new Date(t1.getTime() + day).toISOString() })
    expect(p.xp).toBe(0)
  })

  it('loads older v2 data without reviews/placement', () => {
    window.localStorage.setItem('bloomingo.progress.v1', JSON.stringify({ version: 2, completedLessonIds: [], xp: 0, learnedWordIds: ['hanzi:人'], lessonResults: {}, practice: {} }))
    expect(localProgressRepository.load()).toMatchObject({ reviews: {}, placement: null, learnedWordIds: ['hanzi:人'] })
  })
})
