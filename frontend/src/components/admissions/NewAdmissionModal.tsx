import { useState, type FormEvent } from 'react'
import { X } from 'lucide-react'

interface NewAdmissionModalProps {
  years: string[]
  error: string | null
  busy: boolean
  onClose: () => void
  onCreate: (year: string) => void
}

export function NewAdmissionModal({ years, error, busy, onClose, onCreate }: NewAdmissionModalProps) {
  const [year, setYear] = useState(years[0] ?? '')

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (year) onCreate(year)
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center px-4">
      <button type="button" aria-label="Fermer" onClick={onClose} className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" />
      <form
        onSubmit={onSubmit}
        role="dialog"
        aria-modal="true"
        aria-label="Nouvelle demande d'admission"
        className="relative z-10 w-full max-w-sm rounded-3xl bg-white p-6 shadow-[0_30px_80px_rgba(28,25,23,0.2)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-ink">Nouvelle demande</h2>
            <p className="mt-1 text-xs text-muted">Choisissez l’année d’admission visée.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Fermer" className="grid size-8 place-items-center rounded-lg border border-line text-muted hover:text-ink">
            <X size={16} strokeWidth={2} />
          </button>
        </div>

        <label className="mt-6 block">
          <span className="mb-1.5 block text-xs font-medium text-ink">Année académique</span>
          <select
            value={year}
            onChange={(event) => setYear(event.target.value)}
            className="w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
          >
            {years.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>

        {error ? <p role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p> : null}

        <div className="mt-6 flex gap-2">
          <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-line py-2.5 text-sm font-medium text-muted hover:text-ink">
            Annuler
          </button>
          <button type="submit" disabled={busy || !year} className="flex-1 rounded-xl bg-brand-500 py-2.5 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-60">
            {busy ? 'Création…' : 'Créer la demande'}
          </button>
        </div>
      </form>
    </div>
  )
}
