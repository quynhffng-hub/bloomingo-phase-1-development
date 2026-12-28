import type { RouteObject } from 'react-router-dom'
import { AppLayout } from '@/components/layout/AppLayout'
import { GamesPage } from '@/features/games/GamesPage'
import { HomePage } from '@/features/home/HomePage'
import { LearnModulePage } from '@/features/learn/LearnModulePage'
import { LearnPage } from '@/features/learn/LearnPage'
import { NotFoundPage } from '@/features/not-found/NotFoundPage'
import { PetPage } from '@/features/pet/PetPage'
import { ProfilePage } from '@/features/profile/ProfilePage'
import { RoadmapPage } from '@/features/roadmap/RoadmapPage'
import { OnboardingPage } from '@/features/onboarding/OnboardingPage'
import { LazyLessonRoute } from './LazyLessonRoute'
import { LazyHanziStudio } from './LazyHanziStudio'
import { LazyVocabularyStudio } from './LazyVocabularyStudio'
import { LazyGrammarStudio } from './LazyGrammarStudio'
import { LazyReadingStudio } from './LazyReadingStudio'
import { LazySpeakingStudio } from './LazySpeakingStudio'
import { LazyListeningStudio } from './LazyListeningStudio'
import { LazySurvival } from './LazySurvival'
import { LazyWritingStudio } from './LazyWritingStudio'
import { PlacementPage } from '@/features/placement/PlacementPage'
import { LazyGameRoute } from './LazyGameRoute'
import { LazyNumbersStudio } from './LazyNumbersStudio'
import { LazyPinyinStudio } from './LazyPinyinStudio'
import { RequireOnboarding } from './RequireOnboarding'
import { RouteErrorPage } from './RouteErrorPage'

export const appRoutes: RouteObject[] = [
  {
    path: '/chao-mung',
    element: <OnboardingPage />,
    errorElement: <RouteErrorPage />,
  },
  {
    path: '/bai-hoc/:lessonId',
    element: (
      <RequireOnboarding>
        <LazyLessonRoute />
      </RequireOnboarding>
    ),
    errorElement: <RouteErrorPage />,
  },
  {
    path: '/',
    element: (
      <RequireOnboarding>
        <AppLayout />
      </RequireOnboarding>
    ),
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'hoc-tap', element: <LearnPage /> },
      { path: 'hoc-tap/pinyin', element: <LazyPinyinStudio /> },
      { path: 'hoc-tap/numbers', element: <LazyNumbersStudio /> },
      { path: 'hoc-tap/hanzi', element: <LazyHanziStudio /> },
      { path: 'hoc-tap/vocabulary', element: <LazyVocabularyStudio /> },
      { path: 'hoc-tap/reading', element: <LazyReadingStudio /> },
      { path: 'hoc-tap/speaking', element: <LazySpeakingStudio /> },
      { path: 'hoc-tap/listening', element: <LazyListeningStudio /> },
      { path: 'hoc-tap/survival', element: <LazySurvival /> },
      { path: 'hoc-tap/writing', element: <LazyWritingStudio /> },
      { path: 'hoc-tap/grammar', element: <LazyGrammarStudio /> },
      { path: 'hoc-tap/xep-lop', element: <PlacementPage /> },
      { path: 'tro-choi/:gameId', element: <LazyGameRoute /> },
      { path: 'hoc-tap/:moduleId', element: <LearnModulePage /> },
      { path: 'lo-trinh', element: <RoadmapPage /> },
      { path: 'tro-choi', element: <GamesPage /> },
      { path: 'thu-cung', element: <PetPage /> },
      { path: 'ho-so', element: <ProfilePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
