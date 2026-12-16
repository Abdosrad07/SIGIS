import { LoaderCircle, UserRound } from 'lucide-react'
import {
  createBrowserRouter,
  Navigate,
  Outlet,
  RouterProvider,
  useLocation,
} from 'react-router-dom'
import { PlaceholderPage } from './pages/PlaceholderPage'
import { AppLayout } from './layouts/AppLayout'
import { AuthProvider } from './context/AuthProvider'
import { useAuth } from './context/useAuth'
import { DashboardPage } from './pages/DashboardPage'
import { LoginPage } from './pages/LoginPage'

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

const placeholder = (title: string, description: string, icon: typeof UserRound) => ({
  element: <PlaceholderPage title={title} description={description} icon={icon} />,
})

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
          { path: '/admissions', ...placeholder('Admissions', 'Suivi des demandes d’admission et validation des statuts.', UserRound) },
          { path: '/students', ...placeholder('Étudiants', 'Fiches étudiants, matricules et dossiers scolaires.', UserRound) },
          { path: '/documents', ...placeholder('Documents', 'Pièces administratives téléversées et à valider.', UserRound) },
          { path: '/teaching-units', ...placeholder('Unités d’enseignement', 'Catalogue des UE, crédits et responsables.', UserRound) },
          { path: '/enrollments', ...placeholder('Inscriptions', 'Inscriptions des étudiants par année académique.', UserRound) },
          { path: '/grades', ...placeholder('Notes', 'Saisie et consultation des notes sur une échelle 0–20.', UserRound) },
          { path: '/transcripts', ...placeholder('Relevés', 'Relevés académiques et moyennes pondérées.', UserRound) },
          { path: '/my-admission', ...placeholder('Mon admission', 'Suivi de votre demande d’admission.', UserRound) },
          { path: '/my-documents', ...placeholder('Mes documents', 'Vos pièces administratives et leur statut.', UserRound) },
          { path: '/my-enrollments', ...placeholder('Mes inscriptions', 'Vos unités d’enseignement par année.', UserRound) },
          { path: '/my-grades', ...placeholder('Mes notes', 'Vos notes et votre moyenne générale.', UserRound) },
          { path: '/profile', ...placeholder('Mon profil', 'Informations personnelles et préférences du compte.', UserRound) },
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
