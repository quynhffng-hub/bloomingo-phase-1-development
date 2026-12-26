import { useContext, useMemo } from 'react'
import { LearnerDataContext } from '@/app/providers/learnerContext'
import { curriculumStages } from '@/data/curriculum/stages'
import { computeProgressOverview } from '@/services/progress/progress'

export function useLearnerData() {
  const ctx = useContext(LearnerDataContext)
  if (!ctx) throw new Error('useLearnerData must be used inside <LearnerDataProvider>')
  return ctx
}

export function useProgressOverview() {
  const { progress } = useLearnerData()
  return useMemo(() => computeProgressOverview(curriculumStages, progress), [progress])
}
