import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useLearnerData } from '@/hooks/useLearnerData'
import { paths } from './navigation'

/** Sends first-time learners to onboarding; returning learners go straight through. */
export function RequireOnboarding({ children }: { children: ReactNode }) {
  const { profile } = useLearnerData()
  if (!profile.onboardingCompleted) return <Navigate to={paths.onboarding} replace />
  return children
}
