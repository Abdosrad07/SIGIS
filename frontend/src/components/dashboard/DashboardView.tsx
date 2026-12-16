import { lazy, Suspense } from 'react'
import { CalendarDays, ChevronDown, Download, Search, SlidersHorizontal } from 'lucide-react'

const EnrollmentChart = lazy(() =>
  import('../charts/EnrollmentChart').then((module) => ({ default: module.EnrollmentChart })),
)
const StatusDonut = lazy(() =>
  import('../charts/StatusDonut').then((module) => ({ default: module.StatusDonut })),
)
import { Panel } from '../ui/Panel'
import { StatCard } from '../ui/StatCard'
import { StatusBadge } from '../ui/StatusBadge'
import type { DashboardPayload, User } from '../../types/api'

const roleLabels: Record<User['role'], string> = {
  ADMIN: 'administrateur',
  PERSONNEL: 'du personnel scolaire',
  ENSEIGNANT: 'enseignant',
  ETUDIANT: 'étudiant',
}

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Bonjour'
  if (hour < 18) return 'Bon après-midi'
  return 'Bonsoir'
}

function today() {
  return new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())
}

export function DashboardView({ data, user }: { data: DashboardPayload; user: User }) {
  const kpis = data.kpis[user.role]

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            {greeting()}, {user.first_name} <span aria-hidden="true">👋</span>
          </h1>
          <p className="mt-1 text-sm text-muted">
            Espace {roleLabels[user.role]} — voici l’activité de SIGIS aujourd’hui.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-xs font-medium text-muted sm:inline-flex">
            <CalendarDays size={14} />
            {today()}
          </span>
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-xl bg-ink px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-ink/85"
          >
            <Download size={14} />
            Exporter
          </button>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi, index) => (
          <StatCard key={kpi.key} kpi={kpi} featured={index === 0} />
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel
          className="xl:col-span-2"
          title="Évolution des inscriptions"
          subtitle="Comparaison des inscriptions et des admissions acceptées"
          action={
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs font-medium text-muted hover:text-ink"
            >
              {data.period}
              <ChevronDown size={13} />
            </button>
          }
        >
          <Suspense fallback={<div className="h-[228px] animate-pulse rounded-xl bg-canvas" />}>
            <EnrollmentChart data={data.monthly} />
          </Suspense>
          <div className="mt-3 flex items-center gap-5 border-t border-line pt-3 text-[11px] text-muted">
            <span className="flex items-center gap-2"><span className="size-2 rounded-full bg-brand-500" /> Inscrits</span>
            <span className="flex items-center gap-2"><span className="size-2 rounded-full bg-sage-500" /> Admis</span>
          </div>
        </Panel>

        <Panel title="Statut des admissions" subtitle={`Année ${data.period}`}>
          <Suspense fallback={<div className="h-[176px] animate-pulse rounded-xl bg-canvas" />}>
            <StatusDonut data={data.admissionStatus} />
          </Suspense>
          <ul className="mt-3 space-y-2">
            {data.admissionStatus.map((slice) => (
              <li key={slice.name} className="flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-2 text-muted">
                  <span className="size-2 rounded-full" style={{ backgroundColor: slice.fill }} />
                  {slice.name}
                </span>
                <span className="font-semibold text-ink">{slice.value}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Panel
          className="xl:col-span-2"
          title="Activité récente"
          subtitle="Dernières opérations enregistrées"
          action={
            <div className="flex items-center gap-2">
              <label className="relative block">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" size={13} />
                <input
                  type="search"
                  placeholder="Rechercher"
                  aria-label="Rechercher une activité"
                  className="w-36 rounded-lg border border-line bg-white py-1.5 pl-8 pr-2 text-xs outline-none placeholder:text-muted/70 focus:border-brand-400"
                />
              </label>
              <button
                type="button"
                aria-label="Filtrer les activités"
                className="grid size-8 place-items-center rounded-lg border border-line bg-white text-muted hover:text-ink"
              >
                <SlidersHorizontal size={14} />
              </button>
            </div>
          }
        >
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-xs">
              <thead className="text-[11px] uppercase tracking-wide text-muted">
                <tr className="border-b border-line">
                  <th className="pb-2.5 font-medium">Utilisateur</th>
                  <th className="pb-2.5 font-medium">Activité</th>
                  <th className="pb-2.5 font-medium">Statut</th>
                  <th className="pb-2.5 text-right font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {data.activities.map((activity) => (
                  <tr key={activity.id} className="border-b border-line/70 last:border-0">
                    <td className="py-3">
                      <span className="flex items-center gap-2.5 font-medium text-ink">
                        <span className="grid size-7 place-items-center rounded-full bg-brand-50 text-[10px] font-semibold text-brand-700">
                          {activity.initials}
                        </span>
                        {activity.student}
                      </span>
                    </td>
                    <td className="py-3 text-muted">{activity.action}</td>
                    <td className="py-3"><StatusBadge status={activity.status} /></td>
                    <td className="py-3 text-right text-muted">{activity.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Documents en attente" subtitle="Pièces à vérifier" action={<span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">{data.pendingDocuments.length}</span>}>
          <ul className="space-y-2.5">
            {data.pendingDocuments.map((document) => (
              <li key={document.id} className="flex items-center justify-between gap-3 rounded-xl border border-line bg-canvas px-3 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-ink">{document.title}</p>
                  <p className="mt-0.5 truncate text-[11px] text-muted">{document.student}</p>
                </div>
                <span className="shrink-0 text-[11px] text-muted">{document.date}</span>
              </li>
            ))}
          </ul>
          <button type="button" className="mt-4 w-full rounded-xl border border-line py-2 text-xs font-medium text-muted hover:border-brand-300 hover:text-brand-700">
            Voir tous les documents
          </button>
        </Panel>
      </div>
    </div>
  )
}
