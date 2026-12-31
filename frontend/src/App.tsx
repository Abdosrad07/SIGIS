import { LoaderCircle } from 'lucide-react'
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  RouterProvider,
  useLocation,
} from 'react-router-dom'
import { AdmissionsPage } from './pages/AdmissionsPage'
import { AppLayout } from './layouts/AppLayout'
import { DocumentsPage } from './pages/DocumentsPage'
import { EnrollmentsPage } from './pages/EnrollmentsPage'
import { GradesPage } from './pages/GradesPage'
import { AuthProvider } from './context/AuthProvider'
import { useAuth } from './context/useAuth'
import { DashboardPage } from './pages/DashboardPage'
import { LoginPage } from './pages/LoginPage'
import { ProfilePage } from './pages/ProfilePage'
import { StudentsPage } from './pages/StudentsPage'
import { TeachingUnitsPage } from './pages/TeachingUnitsPage'
import { TranscriptsPage } from './pages/TranscriptsPage'

function RequireAuth() {
  const { user, status } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return (
      <div className="grid min-h-screen place-items-center bg-canvas text-muted">
        <LoaderCircle className="animate-spin" size={22} aria-label="Chargement" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  return <Outlet />
}

const router = createBrowserRouter([
  { path: '/', element: <Navigate to="/dashboard" replace /> },
  { path: '/login', element: <LoginPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/dashboard', element: <DashboardPage /> },
          { path: '/admissions', element: <AdmissionsPage /> },
          { path: '/students', element: <StudentsPage /> },
          { path: '/documents', element: <DocumentsPage /> },
          { path: '/teaching-units', element: <TeachingUnitsPage /> },
          { path: '/enrollments', element: <EnrollmentsPage /> },
          { path: '/grades', element: <GradesPage /> },
          { path: '/transcripts', element: <TranscriptsPage /> },
          { path: '/my-admission', element: <AdmissionsPage /> },
          { path: '/my-documents', element: <DocumentsPage /> },
          { path: '/my-enrollments', element: <EnrollmentsPage /> },
          { path: '/my-grades', element: <GradesPage /> },
          { path: '/profile', element: <ProfilePage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/dashboard" replace /> },
])

function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}

export default App
