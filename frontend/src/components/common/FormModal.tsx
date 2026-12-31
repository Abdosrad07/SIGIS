import type { FormEvent, ReactNode } from 'react'
import { X } from 'lucide-react'

interface FormModalProps {
  title: string
  subtitle?: string
  submitLabel: string
  busy?: boolean
  error?: string | null
  onClose: () => void
  onSubmit: () => void
  children: ReactNode
}

export function FormModal({
  title,
  subtitle,
  submitLabel,
  busy,
  error,
  onClose,
  onSubmit,
  children,
}: FormModalProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onSubmit()
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center px-4">
      <button type="button" aria-label="Fermer" onClick={onClose} className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" />
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative z-10 w-full max-w-sm rounded-3xl bg-white p-6 shadow-[0_30px_80px_rgba(28,25,23,0.2)]"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-ink">{title}</h2>
            {subtitle ? <p className="mt-1 text-xs text-muted">{subtitle}</p> : null}
          </div>
          <button type="button" onClick={onClose} aria-label="Fermer" className="grid size-8 place-items-center rounded-lg border border-line text-muted hover:text-ink">
            <X size={16} strokeWidth={2} />
          </button>
        </div>

        <div className="mt-6 space-y-4">{children}</div>
        {error ? <p role="alert" className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p> : null}

        <div className="mt-6 flex gap-2">
          <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-line py-2.5 text-sm font-medium text-muted hover:text-ink">
            Annuler
          </button>
          <button type="submit" disabled={busy} className="flex-1 rounded-xl bg-brand-500 py-2.5 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-60">
            {busy ? 'Enregistrement…' : submitLabel}
          </button>
        </div>
      </form>
    </div>
  )
}
