import { useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { GraduationCap, LockKeyhole, UserRound } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { ApiError } from '../types/api'

export function LoginPage() {
  const { user, status, login, canSwitchRole } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [username, setUsername] = useState('admin.sigis')
  const [password, setPassword] = useState('demo1234')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (status === 'ready' && user) {
    return <Navigate to="/dashboard" replace />
  }

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await login(username, password)
      const from = (location.state as { from?: string } | null)?.from ?? '/dashboard'
      navigate(from, { replace: true })
    } catch (reason: unknown) {
      setError(reason instanceof ApiError ? reason.message : 'Connexion impossible pour le moment.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden overflow-hidden bg-brand-500 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-24 -top-24 size-80 rounded-full bg-white/10" />
        <div className="absolute -bottom-32 -left-20 size-96 rounded-full bg-black/5" />
        <div className="relative flex items-center gap-2.5 text-lg font-semibold">
          <span className="grid size-9 place-items-center rounded-xl bg-white/20"><GraduationCap size={20} /></span>
          SIGIS
        </div>
        <div className="relative max-w-md space-y-5">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/70">Système intégré de gestion scolaire</p>
          <h1 className="text-4xl font-semibold leading-tight tracking-tight">
            Toute la scolarité, au même endroit.
          </h1>
          <p className="text-sm leading-relaxed text-white/80">
            Admissions, dossiers étudiants, documents, inscriptions et relevés : suivez chaque étape
            avec une vue claire, adaptée à votre rôle.
          </p>
        </div>
        <p className="relative text-xs text-white/60">© 2026 SIGIS · Yaoundé</p>
      </section>

      <section className="flex items-center justify-center bg-canvas px-5 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 text-lg font-semibold text-ink lg:hidden">
            <span className="grid size-9 place-items-center rounded-xl bg-brand-500 text-white"><GraduationCap size={20} /></span>
            SIGIS
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-ink">Content de vous revoir</h2>
          <p className="mt-1 text-sm text-muted">Connectez-vous pour accéder à votre espace.</p>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-ink">Identifiant</span>
              <span className="relative block">
                <UserRound className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={16} />
                <input
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                  required
                  className="w-full rounded-xl border border-line bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
                />
              </span>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-ink">Mot de passe</span>
              <span className="relative block">
                <LockKeyhole className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={16} />
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                  className="w-full rounded-xl border border-line bg-white py-2.5 pl-10 pr-3 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
                />
              </span>
            </label>

            {error ? (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</p>
            ) : null}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-brand-500 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-brand-600 disabled:opacity-60"
            >
              {submitting ? 'Connexion en cours…' : 'Se connecter'}
            </button>
          </form>

          {canSwitchRole ? (
            <p className="mt-5 rounded-lg border border-dashed border-line bg-white px-3 py-2 text-[11px] leading-relaxed text-muted">
              Mode démo : identifiants préremplis. Saisissez « mauvais-mot-de-passe » pour tester une erreur 401.
            </p>
          ) : null}
        </div>
      </section>
    </main>
  )
}
