import { BookOpen, Gamepad2, House, PawPrint, Route, UserRound, type LucideIcon } from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  /** Match only the exact path (for "/"). */
  end?: boolean
}

/** Single source of truth for primary navigation — used by the sidebar and the mobile tab bar. */
export const navItems: NavItem[] = [
  { to: '/', label: 'Trang chủ', icon: House, end: true },
  { to: '/hoc-tap', label: 'Học tập', icon: BookOpen },
  { to: '/lo-trinh', label: 'Lộ trình', icon: Route },
  { to: '/tro-choi', label: 'Trò chơi', icon: Gamepad2 },
  { to: '/thu-cung', label: 'Thú cưng', icon: PawPrint },
  { to: '/ho-so', label: 'Hồ sơ', icon: UserRound },
]

export const paths = {
  home: '/',
  learn: '/hoc-tap',
  learnModule: (id: string) => `/hoc-tap/${id}`,
  roadmap: '/lo-trinh',
  placement: '/hoc-tap/xep-lop',
  game: (id: string) => `/tro-choi/${id}`,
  roadmapUnit: (unitId: string) => `/lo-trinh?bai=${encodeURIComponent(unitId)}`,
  games: '/tro-choi',
  pet: '/thu-cung',
  profile: '/ho-so',
  lesson: (id: string) => `/bai-hoc/${id}`,
  onboarding: '/chao-mung',
  onboardingRedo: '/chao-mung?lam-lai=1',
} as const
