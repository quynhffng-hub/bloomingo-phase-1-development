import { Briefcase, Flower2, GraduationCap, Heart, Landmark, Leaf, Plane, Sprout, type LucideIcon } from 'lucide-react'
import type { LearningGoalIcon, LevelIcon } from '@/data/onboarding/options'

export const goalIcons: Record<LearningGoalIcon, LucideIcon> = {
  plane: Plane,
  graduation: GraduationCap,
  briefcase: Briefcase,
  landmark: Landmark,
  heart: Heart,
}

export const levelIcons: Record<LevelIcon, LucideIcon> = {
  seed: Sprout,
  sprout: Leaf,
  flower: Flower2,
}
