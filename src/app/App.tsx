import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { LearnerDataProvider } from './providers/LearnerDataProvider'
import { appRoutes } from './routes'

const router = createBrowserRouter(appRoutes)

export function App() {
  return (
    <LearnerDataProvider>
      <RouterProvider router={router} />
    </LearnerDataProvider>
  )
}
