import { useState } from 'react'
import { CalendarDays, GraduationCap, Layers3, UserRound } from 'lucide-react'
import { DetailDrawer } from '../components/common/DetailDrawer'
import { FilterBar } from '../components/common/FilterBar'
import { ResourceHeader } from '../components/common/ResourceHeader'
import { ResourceTable, type Column } from '../components/common/ResourceTable'
import { useAuth } from '../context/useAuth'
import { useResource } from '../hooks/useResource'
import type { Transcript } from '../types/api'

const columns: Column<Transcript>[] = [
  { key: 'student', label: 'Étudiant', icon: UserRound, render: (row) => <span className="font-medium text-ink">{row.student_name}</span> },
  { key: 'year', label: 'Année', icon: CalendarDays, render: (row) => <span className="text-muted">{row.academic_year}</span> },
  {
    key: 'average',
    label: 'Moyenne',
    icon: GraduationCap,
    render: (row) => (
      <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${Number(row.average) >= 10 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
        {row.average} / 20
      </span>
    ),
  },
  { key: 'credits', label: 'Crédits', icon: Layers3, render: (row) => <span className="font-medium text-ink">{row.credits}</span> },
]

export function TranscriptsPage() {
  const { user } = useAuth()
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<Transcript | null>(null)
  const isStaff = user?.role === 'ADMIN' || user?.role === 'PERSONNEL'
  const params = { page, page_size: 6, q, ...(isStaff ? {} : { student: user?.id }) }
  const { result, error } = useResource<Transcript>('/transcripts/', params)

  return (
    <div className="space-y-5">
      <ResourceHeader
        title={isStaff ? 'Relevés' : 'Mon relevé'}
        description={isStaff ? 'Relevés académiques et moyennes pondérées.' : 'Votre relevé académique par année.'}
        count={result?.pagination?.count}
      />
      <FilterBar
        value={q}
        onChange={(value) => {
          setQ(value)
          setPage(1)
        }}
        placeholder="Rechercher un étudiant ou une année"
        label="Rechercher un relevé"
        showReset={Boolean(q)}
        onReset={() => {
          setQ('')
          setPage(1)
        }}
      />
      {error ? <div className="rounded-2xl border border-rose-100 bg-rose-50 p-5 text-sm text-rose-700">{error}</div> : null}
      <ResourceTable
        columns={columns}
        rows={result?.items ?? []}
        pagination={result?.pagination}
        onSelect={setSelected}
        onPageChange={setPage}
        rowLabel={(row) => `Voir le relevé de ${row.student_name}`}
      />
      {selected ? (
        <DetailDrawer
          title={`Relevé ${selected.academic_year}`}
          subtitle="Relevé académique"
          onClose={() => setSelected(null)}
          info={[
            { label: 'Étudiant', value: selected.student_name },
            { label: 'Moyenne pondérée', value: `${selected.average} / 20` },
            { label: 'Crédits validés', value: selected.credits },
          ]}
        >
          <section>
            <h3 className="mb-3 text-sm font-semibold text-ink">Unités d’enseignement</h3>
            <div className="overflow-hidden rounded-xl border border-line">
              <table className="w-full text-left text-xs">
                <thead className="bg-canvas text-[11px] uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-3 py-2 font-medium">UE</th>
                    <th className="px-3 py-2 font-medium">Crédits</th>
                    <th className="px-3 py-2 text-right font-medium">Note</th>
                  </tr>
                </thead>
                <tbody>
                  {selected.lines.map((line) => (
                    <tr key={line.code} className="border-t border-line/70">
                      <td className="px-3 py-2">
                        <span className="font-medium text-ink">{line.name}</span>
                        <span className="ml-2 font-mono text-[10px] text-muted">{line.code}</span>
                      </td>
                      <td className="px-3 py-2 text-muted">{line.credits}</td>
                      <td className="px-3 py-2 text-right font-semibold text-ink">{line.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </DetailDrawer>
      ) : null}
    </div>
  )
}
