import { useState } from 'react'
import { BookOpen, CalendarClock, GraduationCap, UserRound } from 'lucide-react'
import { DetailDrawer } from '../components/common/DetailDrawer'
import { FilterBar } from '../components/common/FilterBar'
import { ResourceHeader } from '../components/common/ResourceHeader'
import { ResourceTable, type Column } from '../components/common/ResourceTable'
import { useAuth } from '../context/useAuth'
import { useResource } from '../hooks/useResource'
import { updateResource } from '../services/resources'
import { ApiError } from '../types/api'
import type { Grade } from '../types/api'

const columns: Column<Grade>[] = [
  { key: 'student', label: 'Étudiant', icon: UserRound, render: (row) => <span className="font-medium text-ink">{row.student_name}</span> },
  { key: 'unit', label: 'Unité d’enseignement', icon: BookOpen, render: (row) => <span className="text-muted">{row.unit_name}</span> },
  {
    key: 'value',
    label: 'Note',
    icon: GraduationCap,
    render: (row) => (
      <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${Number(row.value) >= 10 ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
        {row.value} / 20
      </span>
    ),
  },
  {
    key: 'updated',
    label: 'Mise à jour',
    icon: CalendarClock,
    render: (row) => (
      <span className="text-muted">
        {new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(row.updated_at))}
      </span>
    ),
  },
]

export function GradesPage() {
  const { user } = useAuth()
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<Grade | null>(null)
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const isStaff = user?.role === 'ADMIN' || user?.role === 'PERSONNEL' || user?.role === 'ENSEIGNANT'
  const params = { page, page_size: 6, q, ...(isStaff ? {} : { student: user?.id }) }
  const { result, error: loadError, refresh } = useResource<Grade>('/grades/', params)

  const onSave = async () => {
    if (!selected) return
    setBusy(true)
    setError(null)
    try {
      const updated = await updateResource<Grade>(`/grades/${selected.id}/`, { value: Number(value) })
      setSelected(updated)
      refresh()
    } catch (reason: unknown) {
      setError(reason instanceof ApiError ? reason.message : 'Enregistrement impossible.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <ResourceHeader
        title={isStaff ? 'Notes' : 'Mes notes'}
        description={isStaff ? 'Saisie et consultation des notes sur une échelle 0–20.' : 'Vos notes et leur date de mise à jour.'}
        count={result?.pagination?.count}
      />
      <FilterBar
        value={q}
        onChange={(newValue) => {
          setQ(newValue)
          setPage(1)
        }}
        placeholder="Rechercher un étudiant ou une UE"
        label="Rechercher une note"
        showReset={Boolean(q)}
        onReset={() => {
          setQ('')
          setPage(1)
        }}
      />
      {loadError ? <div className="rounded-2xl border border-rose-100 bg-rose-50 p-5 text-sm text-rose-700">{loadError}</div> : null}
      <ResourceTable
        columns={columns}
        rows={result?.items ?? []}
        pagination={result?.pagination}
        onSelect={(row) => {
          setSelected(row)
          setValue(row.value)
          setError(null)
        }}
        onPageChange={setPage}
        rowLabel={(row) => `Voir la note de ${row.student_name}`}
      />
      {selected ? (
        <DetailDrawer
          title={selected.unit_name}
          subtitle="Note"
          onClose={() => setSelected(null)}
          info={[
            { label: 'Étudiant', value: selected.student_name },
            { label: 'Valeur actuelle', value: `${selected.value} / 20` },
          ]}
          footer={
            isStaff ? (
              <div className="space-y-3">
                <label className="block">
                  <span className="mb-1.5 block text-xs font-medium text-ink">Nouvelle note (0–20)</span>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    step="0.25"
                    value={value}
                    onChange={(event) => setValue(event.target.value)}
                    className="w-full rounded-xl border border-line px-3 py-2.5 text-sm outline-none focus:border-brand-400"
                  />
                </label>
                {error ? <p role="alert" className="text-xs text-rose-700">{error}</p> : null}
                <button
                  type="button"
                  onClick={onSave}
                  disabled={busy}
                  className="w-full rounded-xl bg-brand-500 py-2.5 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-60"
                >
                  Enregistrer la note
                </button>
              </div>
            ) : (
              <p className="text-center text-xs text-muted">Aucune action disponible pour cette note.</p>
            )
          }
        />
      ) : null}
    </div>
  )
}
