import {
  ArrowDown,
  ArrowDownUp,
  ArrowUp,
  BadgeCheck,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Hash,
  Plus,
  RotateCcw,
  Search,
  UserRound,
} from 'lucide-react'
import { AdmissionStatusBadge } from './AdmissionStatusBadge'
import type { Admission, AdmissionFilters, AdmissionStatus, Pagination, Role } from '../../types/api'

const statusOptions: {
  value: AdmissionStatus | ''
  label: string
  idle: string
  active: string
}[] = [
  {
    value: '',
    label: 'Tous',
    idle: 'border border-line bg-white text-muted hover:text-ink',
    active: 'bg-brand-500 text-white',
  },
  {
    value: 'SUBMITTED',
    label: 'À traiter',
    idle: 'bg-amber-50 text-amber-700 hover:bg-amber-100',
    active: 'bg-amber-500 text-white',
  },
  {
    value: 'DRAFT',
    label: 'Brouillons',
    idle: 'bg-stone-100 text-stone-600 hover:bg-stone-200',
    active: 'bg-stone-500 text-white',
  },
  {
    value: 'ACCEPTED',
    label: 'Acceptées',
    idle: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
    active: 'bg-emerald-600 text-white',
  },
  {
    value: 'REJECTED',
    label: 'Rejetées',
    idle: 'bg-rose-50 text-rose-700 hover:bg-rose-100',
    active: 'bg-rose-600 text-white',
  },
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
  const hasFilters = Boolean(filters.q || filters.status || filters.academic_year || filters.sort)
  const sortedByDate = filters.sort === 'submitted_at'
  const sortIcon = !sortedByDate ? (
    <ArrowDownUp size={12} strokeWidth={2} className="opacity-50" />
  ) : filters.order === 'asc' ? (
    <ArrowUp size={12} strokeWidth={2.2} />
  ) : (
    <ArrowDown size={12} strokeWidth={2.2} />
  )

  const toggleDateSort = () => {
    onChange({
      sort: 'submitted_at',
      order: sortedByDate && filters.order === 'asc' ? 'desc' : 'asc',
    })
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight text-ink">Admissions</h1>
            <span className="rounded-full bg-brand-500 px-3 py-1 text-[11px] font-semibold text-white">
              {pagination?.count ?? 0} demandes
            </span>
          </div>
          <p className="mt-1 text-sm text-muted">
            {role === 'ETUDIANT'
              ? 'Suivez votre demande et son avancement.'
              : 'Suivi des demandes et décisions à rendre.'}
          </p>
        </div>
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

        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Filtrer par statut">
          {statusOptions.map((option) => {
            const active = (filters.status ?? '') === option.value
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => onChange({ status: option.value })}
                className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition-colors ${
                  active ? option.active : option.idle
                }`}
              >
                {option.label}
              </button>
            )
          })}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-line bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-xs">
            <thead className="bg-canvas text-[11px] uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">
                  <span className="inline-flex items-center gap-2"><Hash size={13} strokeWidth={2} /> Réf.</span>
                </th>
                <th className="px-4 py-3 font-medium">
                  <span className="inline-flex items-center gap-2"><UserRound size={13} strokeWidth={2} /> Candidat</span>
                </th>
                <th className="px-4 py-3 font-medium">
                  <span className="inline-flex items-center gap-2"><CalendarDays size={13} strokeWidth={2} /> Année</span>
                </th>
                <th className="px-4 py-3 font-medium">
                  <span className="inline-flex items-center gap-2"><BadgeCheck size={13} strokeWidth={2} /> Statut</span>
                </th>
                <th className="px-4 py-3 font-medium">
                  <button
                    type="button"
                    onClick={toggleDateSort}
                    aria-label="Trier par date de soumission"
                    className={`inline-flex items-center gap-1.5 transition-colors hover:text-ink ${
                      sortedByDate ? 'text-ink' : ''
                    }`}
                  >
                    <Clock3 size={13} strokeWidth={2} />
                    Soumise le
                    {sortIcon}
                  </button>
                </th>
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
                    <tr
                      key={admission.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`Voir l'admission ${admission.id}`}
                      onClick={() => onSelect(admission)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault()
                          onSelect(admission)
                        }
                      }}
                      className="group cursor-pointer border-t border-line/70 transition-colors hover:bg-canvas/70 focus:bg-brand-50 focus:outline-none"
                    >
                      <td className="px-4 py-3 font-mono text-[11px] text-muted">#{admission.id}</td>
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-2.5">
                          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-brand-50 text-[10px] font-semibold text-brand-700">
                            {initials}
                          </span>
                          <span className="flex items-center gap-2 font-medium text-ink">
                            {admission.applicant_name}
                            <ChevronRight size={13} strokeWidth={2} className="text-brand-500 opacity-0 transition-opacity group-hover:opacity-100" />
                          </span>
                        </span>
                      </td>
                      <td className="px-4 py-3 font-medium text-ink">{admission.academic_year}</td>
                      <td className="px-4 py-3"><AdmissionStatusBadge status={admission.status} /></td>
                      <td className="px-4 py-3 text-muted">{formatDate(admission.submitted_at)}</td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col items-center gap-3 border-t border-line px-5 py-4">
          <p className="text-xs text-muted">
            Page <span className="font-semibold text-ink">{page}</span> sur {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!pagination?.previous}
              onClick={() => onChange({ page: page - 1 })}
              aria-label="Page précédente"
              className="grid size-9 place-items-center rounded-full bg-black text-white transition-opacity hover:opacity-80 disabled:opacity-30"
            >
              <ChevronLeft size={16} strokeWidth={2.2} />
            </button>
            <button
              type="button"
              disabled={!pagination?.next}
              onClick={() => onChange({ page: page + 1 })}
              aria-label="Page suivante"
              className="grid size-9 place-items-center rounded-full bg-black text-white transition-opacity hover:opacity-80 disabled:opacity-30"
            >
              <ChevronRight size={16} strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </section>
    </div>
  )
}
