import { ChevronLeft, ChevronRight, Plus, RotateCcw, Search } from 'lucide-react'
import { AdmissionStatusBadge } from './AdmissionStatusBadge'
import type { Admission, AdmissionFilters, AdmissionStatus, Pagination, Role } from '../../types/api'

const statusOptions: { value: AdmissionStatus | ''; label: string }[] = [
  { value: '', label: 'Tous les statuts' },
  { value: 'SUBMITTED', label: 'À traiter' },
  { value: 'DRAFT', label: 'Brouillons' },
  { value: 'ACCEPTED', label: 'Acceptées' },
  { value: 'REJECTED', label: 'Rejetées' },
]

function formatDate(value: string | null) {
  if (!value) return '—'
  return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).format(
    new Date(value),
  )
}

interface AdmissionsViewProps {
  admissions: Admission[]
  pagination: Pagination | undefined
  filters: AdmissionFilters
  years: string[]
  role: Role
  onChange: (next: Partial<AdmissionFilters>) => void
  onReset: () => void
  onSelect: (admission: Admission) => void
  onNew: () => void
}

export function AdmissionsView({
  admissions,
  pagination,
  filters,
  years,
  role,
  onChange,
  onReset,
  onSelect,
  onNew,
}: AdmissionsViewProps) {
  const page = pagination?.page ?? 1
  const totalPages = Math.max(1, Math.ceil((pagination?.count ?? 0) / (pagination?.page_size ?? 6)))
  const hasFilters = Boolean(filters.q || filters.status || filters.academic_year)

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink">Admissions</h1>
          <p className="mt-1 text-sm text-muted">
            {role === 'ETUDIANT'
              ? 'Suivez votre demande et son avancement.'
              : 'Suivi des demandes et décisions à rendre.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-line bg-white px-3 py-1.5 text-xs font-medium text-muted">
            {pagination?.count ?? 0} demandes
          </span>
          {role === 'ETUDIANT' ? (
            <button
              type="button"
              onClick={onNew}
              className="inline-flex items-center gap-2 rounded-xl bg-brand-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-600"
            >
              <Plus size={14} strokeWidth={2.2} />
              Nouvelle demande
            </button>
          ) : null}
        </div>
      </header>

      <section className="rounded-2xl border border-line bg-white p-4" aria-label="Filtres des admissions">
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative min-w-56 flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={14} strokeWidth={2} />
            <input
              type="search"
              value={filters.q ?? ''}
              onChange={(event) => onChange({ q: event.target.value })}
              placeholder="Rechercher un candidat ou un numéro"
              aria-label="Rechercher une admission"
              className="w-full rounded-xl border border-line bg-canvas py-2 pl-9 pr-3 text-xs outline-none placeholder:text-muted/70 focus:border-brand-400 focus:bg-white"
            />
          </label>
          <select
            value={filters.status ?? ''}
            onChange={(event) => onChange({ status: event.target.value as AdmissionStatus | '' })}
            aria-label="Filtrer par statut"
            className="rounded-xl border border-line bg-white px-3 py-2 text-xs outline-none focus:border-brand-400"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
          <select
            value={filters.academic_year ?? ''}
            onChange={(event) => onChange({ academic_year: event.target.value })}
            aria-label="Filtrer par année académique"
            className="rounded-xl border border-line bg-white px-3 py-2 text-xs outline-none focus:border-brand-400"
          >
            <option value="">Toutes les années</option>
            {years.map((year) => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
          {hasFilters ? (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium text-muted hover:bg-canvas hover:text-ink"
            >
              <RotateCcw size={13} strokeWidth={2} />
              Réinitialiser
            </button>
          ) : null}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-line bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs">
            <thead className="bg-canvas text-[11px] uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Candidat</th>
                <th className="px-4 py-3 font-medium">Année</th>
                <th className="px-4 py-3 font-medium">Statut</th>
                <th className="px-4 py-3 font-medium">Soumise le</th>
                <th className="px-4 py-3 text-right font-medium">Détail</th>
              </tr>
            </thead>
            <tbody>
              {admissions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center">
                    <p className="text-sm font-medium text-ink">Aucune admission trouvée</p>
                    <p className="mt-1 text-xs text-muted">Essayez de modifier les filtres.</p>
                  </td>
                </tr>
              ) : (
                admissions.map((admission) => {
                  const initials = admission.applicant_name
                    .split(' ')
                    .map((part) => part.charAt(0))
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()
                  return (
                    <tr key={admission.id} className="border-t border-line/70">
                      <td className="px-5 py-3">
                        <span className="flex items-center gap-2.5 font-medium text-ink">
                          <span className="grid size-8 place-items-center rounded-full bg-brand-50 text-[10px] font-semibold text-brand-700">
                            {initials}
                          </span>
                          <span>
                            {admission.applicant_name}
                            <span className="ml-2 text-[11px] font-normal text-muted">#{admission.id}</span>
                          </span>
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-ink">{admission.academic_year}</td>
                      <td className="px-4 py-3"><AdmissionStatusBadge status={admission.status} /></td>
                      <td className="px-4 py-3 text-muted">{formatDate(admission.submitted_at)}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => onSelect(admission)}
                          aria-label={`Voir l'admission ${admission.id}`}
                          className="inline-grid size-8 place-items-center rounded-lg border border-line text-muted hover:border-brand-300 hover:text-brand-700"
                        >
                          <ChevronRight size={15} strokeWidth={2} />
                        </button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3">
          <p className="text-xs text-muted">
            Page <span className="font-semibold text-ink">{page}</span> sur {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={!pagination?.previous}
              onClick={() => onChange({ page: page - 1 })}
              aria-label="Page précédente"
              className="grid size-8 place-items-center rounded-lg border border-line text-muted enabled:hover:text-ink disabled:opacity-40"
            >
              <ChevronLeft size={15} strokeWidth={2} />
            </button>
            <button
              type="button"
              disabled={!pagination?.next}
              onClick={() => onChange({ page: page + 1 })}
              aria-label="Page suivante"
              className="grid size-8 place-items-center rounded-lg border border-line text-muted enabled:hover:text-ink disabled:opacity-40"
            >
              <ChevronRight size={15} strokeWidth={2} />
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
