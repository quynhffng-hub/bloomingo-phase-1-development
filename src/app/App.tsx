import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { LearnerDataProvider } from './providers/LearnerDataProvider'
import { appRoutes } from './routes'

// BASE_URL is '/' locally and '/bloomingo-phase-1-development/' on GitHub Pages (see vite.config.ts).
const router = createBrowserRouter(appRoutes, { basename: import.meta.env.BASE_URL })

export function App() {
  return (
    <LearnerDataProvider>
      <RouterProvider router={router} />
    </LearnerDataProvider>
  )
}
