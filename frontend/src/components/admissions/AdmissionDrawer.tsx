import { Check, ChevronRight, X } from 'lucide-react'
import { AdmissionStatusBadge } from './AdmissionStatusBadge'
import type { Admission, AdmissionStatus, Role } from '../../types/api'

function formatDate(value: string | null) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).format(
    new Date(value),
  )
}

const steps = [
  { key: 'DRAFT', label: 'Brouillon' },
  { key: 'SUBMITTED', label: 'Soumise' },
  { key: 'DECISION', label: 'Décision' },
]

function stepIndex(status: AdmissionStatus) {
  if (status === 'DRAFT') return 0
  if (status === 'SUBMITTED') return 1
  return 2
}

interface AdmissionDrawerProps {
  admission: Admission
  role: Role
  busy: boolean
  error: string | null
  onClose: () => void
  onStatusChange: (status: AdmissionStatus) => void
}

export function AdmissionDrawer({
  admission,
  role,
  busy,
  error,
  onClose,
  onStatusChange,
}: AdmissionDrawerProps) {
  const isStaff = role === 'ADMIN' || role === 'PERSONNEL'
  const isOwner = role === 'ETUDIANT'
  const current = stepIndex(admission.status)
  const initials = admission.applicant_name
    .split(' ')
    .map((part) => part.charAt(0))
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <button type="button" aria-label="Fermer le détail" onClick={onClose} className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Détail de l'admission ${admission.id}`}
        className="relative z-50 flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-[-20px_0_60px_rgba(28,25,23,0.16)]"
      >
        <header className="flex items-start justify-between gap-3 border-b border-line px-6 py-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Dossier d’admission</p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink">Demande #{admission.id}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Fermer" className="grid size-8 place-items-center rounded-lg border border-line text-muted hover:text-ink">
            <X size={16} strokeWidth={2} />
          </button>
        </header>

        <div className="flex-1 space-y-6 px-6 py-6">
          <div className="flex items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700">
              {initials}
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">{admission.applicant_name}</p>
              <p className="text-xs text-muted">Candidat</p>
            </div>
            <div className="ml-auto">
              <AdmissionStatusBadge status={admission.status} />
            </div>
          </div>

          <section>
            <h3 className="mb-4 text-sm font-semibold text-ink">Avancement</h3>
            <ol className="space-y-0">
              {steps.map((step, index) => {
                const done = index < current
                const active = index === current
                const decisionRejected = index === 2 && admission.status === 'REJECTED'
                return (
                  <li key={step.key} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span
                        className={`grid size-7 shrink-0 place-items-center rounded-full border text-[11px] font-semibold ${
                          active
                            ? decisionRejected
                              ? 'border-rose-500 bg-rose-500 text-white'
                              : 'border-brand-500 bg-brand-500 text-white'
                            : done
                              ? 'border-emerald-500 bg-emerald-500 text-white'
                              : 'border-line bg-canvas text-muted'
                        }`}
                      >
                        {done || active ? <Check size={13} strokeWidth={2.5} /> : index + 1}
                      </span>
                      {index < steps.length - 1 ? (
                        <span className={`my-1 w-px flex-1 ${done ? 'bg-emerald-300' : 'bg-line'}`} />
                      ) : null}
                    </div>
                    <div className="pb-5">
                      <p className={`text-[13px] font-medium ${active || done ? 'text-ink' : 'text-muted'}`}>
                        {step.key === 'DECISION' && admission.status === 'REJECTED' ? 'Rejetée' : step.label}
                      </p>
                      {active ? <p className="mt-0.5 text-[11px] text-brand-700">Étape actuelle</p> : null}
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>

          <section className="rounded-2xl border border-line bg-canvas p-4">
            <h3 className="mb-3 text-sm font-semibold text-ink">Informations</h3>
            <dl className="space-y-2.5 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Année académique</dt>
                <dd className="font-medium text-ink">{admission.academic_year}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Créée le</dt>
                <dd className="font-medium text-ink">{formatDate(admission.created_at)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-muted">Soumise le</dt>
                <dd className="font-medium text-ink">{formatDate(admission.submitted_at)}</dd>
              </div>
            </dl>
          </section>

          {error ? <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p> : null}
        </div>

        <footer className="border-t border-line bg-white px-6 py-4">
          {isOwner && admission.status === 'DRAFT' ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => onStatusChange('SUBMITTED')}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-2.5 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-60"
            >
              Soumettre la demande <ChevronRight size={15} strokeWidth={2.2} />
            </button>
          ) : null}

          {isStaff && admission.status === 'SUBMITTED' ? (
            <div className="flex gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => onStatusChange('REJECTED')}
                className="flex-1 rounded-xl border border-rose-200 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
              >
                Refuser
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => onStatusChange('ACCEPTED')}
                className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                Accepter
              </button>
            </div>
          ) : null}

          {(isStaff && admission.status !== 'SUBMITTED') || (isOwner && admission.status !== 'DRAFT') ? (
            <p className="text-center text-xs text-muted">
              Aucune action disponible pour cette demande.
            </p>
          ) : null}
        </footer>
      </aside>
    </div>
  )
}
