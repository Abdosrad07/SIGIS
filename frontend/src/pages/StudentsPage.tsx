import { useState } from 'react'
import { CalendarDays, FileText, Hash, UserRound } from 'lucide-react'
import { DetailDrawer } from '../components/common/DetailDrawer'
import { FilterBar } from '../components/common/FilterBar'
import { ResourceHeader } from '../components/common/ResourceHeader'
import { ResourceTable, type Column } from '../components/common/ResourceTable'
import { useResource } from '../hooks/useResource'
import type { StudentRecord } from '../types/api'

const columns: Column<StudentRecord>[] = [
  {
    key: 'matricule',
    label: 'Matricule',
    icon: Hash,
    render: (row) => <span className="font-mono text-[11px] text-muted">{row.matricule}</span>,
  },
  {
    key: 'name',
    label: 'Étudiant',
    icon: UserRound,
    render: (row) => {
      const initials = `${row.first_name.charAt(0)}${row.last_name.charAt(0)}`.toUpperCase()
      return (
        <span className="flex items-center gap-2.5 font-medium text-ink">
          <span className="grid size-8 place-items-center rounded-full bg-brand-50 text-[10px] font-semibold text-brand-700">{initials}</span>
          {row.first_name} {row.last_name}
        </span>
      )
    },
  },
  { key: 'year', label: 'Année', icon: CalendarDays, render: (row) => <span className="font-medium text-ink">{row.academic_year}</span> },
  {
    key: 'documents',
    label: 'Documents',
    icon: FileText,
    render: (row) => (
      <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700">
        {row.documents_count}
      </span>
    ),
  },
]

export function StudentsPage() {
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<StudentRecord | null>(null)
  const { result, error } = useResource<StudentRecord>('/students/', { page, page_size: 6, q })

  return (
    <div className="space-y-5">
      <ResourceHeader
        title="Étudiants"
        description="Fiches étudiants, matricules et dossiers scolaires."
        count={result?.pagination?.count}
      />
      <FilterBar
        value={q}
        onChange={(value) => {
          setQ(value)
          setPage(1)
        }}
        placeholder="Rechercher un étudiant ou un matricule"
        label="Rechercher un étudiant"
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
        rowLabel={(row) => `Voir la fiche de ${row.first_name} ${row.last_name}`}
      />
      {selected ? (
        <DetailDrawer
          title={`${selected.first_name} ${selected.last_name}`}
          subtitle="Fiche étudiant"
          onClose={() => setSelected(null)}
          info={[
            { label: 'Matricule', value: selected.matricule },
            { label: 'Année académique', value: selected.academic_year },
            { label: 'Email', value: selected.email },
            { label: 'Documents', value: selected.documents_count },
          ]}
        />
      ) : null}
    </div>
  )
}
