import { useState, type FormEvent } from 'react'
import { GraduationCap, LockKeyhole } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { ApiError } from '../types/api'
import type { User } from '../types/api'

const roleLabels: Record<User['role'], string> = {
  ADMIN: 'Administrateur',
  PERSONNEL: 'Personnel',
  ENSEIGNANT: 'Enseignant',
  ETUDIANT: 'Étudiant',
}

function ProfileForm({ user }: { user: User }) {
  const { updateProfile } = useAuth()
  const [form, setForm] = useState({
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    setSaved(false)
    try {
      await updateProfile(form)
      setSaved(true)
    } catch (reason: unknown) {
      setError(reason instanceof ApiError ? reason.message : 'Mise à jour impossible.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-xl rounded-2xl border border-line bg-white p-6">
      <div className="mb-6 flex items-center gap-3">
        <span className="grid size-14 place-items-center rounded-full bg-brand-500 text-lg font-semibold text-white">
          {`${user.first_name.charAt(0)}${user.last_name.charAt(0)}`.toUpperCase()}
        </span>
        <div>
          <p className="text-sm font-semibold text-ink">{user.first_name} {user.last_name}</p>
          <p className="text-xs text-muted">{user.username}</p>
        </div>
        <span className="ml-auto rounded-full bg-brand-50 px-3 py-1 text-[11px] font-semibold text-brand-700">
          {roleLabels[user.role]}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-ink">Prénom</span>
          <input value={form.first_name} onChange={(event) => setForm({ ...form, first_name: event.target.value })} required className="w-full rounded-xl border border-line px-3 py-2.5 text-sm outline-none focus:border-brand-400" />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-xs font-medium text-ink">Nom</span>
          <input value={form.last_name} onChange={(event) => setForm({ ...form, last_name: event.target.value })} required className="w-full rounded-xl border border-line px-3 py-2.5 text-sm outline-none focus:border-brand-400" />
        </label>
        <label className="block sm:col-span-2">
          <span className="mb-1.5 block text-xs font-medium text-ink">Adresse email</span>
          <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required className="w-full rounded-xl border border-line px-3 py-2.5 text-sm outline-none focus:border-brand-400" />
        </label>
      </div>

      <div className="mt-5 flex items-center gap-2 rounded-xl bg-canvas px-3 py-2.5 text-xs text-muted">
        <LockKeyhole size={14} strokeWidth={2} />
        Le rôle du compte est géré par l’administration et ne peut pas être modifié ici.
      </div>

      {error ? <p role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p> : null}
      {saved ? <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700">Profil mis à jour.</p> : null}

      <button type="submit" disabled={busy} className="mt-6 rounded-xl bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-60">
        {busy ? 'Enregistrement…' : 'Enregistrer les modifications'}
      </button>
    </form>
  )
}

export function ProfilePage() {
  const { user } = useAuth()
  if (!user) return null

  return (
    <div className="space-y-5">
      <header>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-semibold tracking-tight text-ink">Mon profil</h1>
          <span className="rounded-full bg-brand-500 px-3 py-1 text-[11px] font-semibold text-white">
            <GraduationCap size={12} strokeWidth={2.2} className="mr-1 inline" />
            {roleLabels[user.role]}
          </span>
        </div>
        <p className="mt-1 text-sm text-muted">Informations personnelles associées à votre compte SIGIS.</p>
      </header>
      <ProfileForm key={`${user.id}-${user.first_name}`} user={user} />
    </div>
  )
}
