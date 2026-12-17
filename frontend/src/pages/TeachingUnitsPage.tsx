import { useState } from 'react'
import { BookOpen, GraduationCap, Hash, Layers3 } from 'lucide-react'
import { DetailDrawer } from '../components/common/DetailDrawer'
import { FilterBar } from '../components/common/FilterBar'
import { FormModal } from '../components/common/FormModal'
import { ResourceHeader } from '../components/common/ResourceHeader'
import { ResourceTable, type Column } from '../components/common/ResourceTable'
import { useAuth } from '../context/useAuth'
import { useResource } from '../hooks/useResource'
import { createResource } from '../services/resources'
import { ApiError } from '../types/api'
import type { TeachingUnit } from '../types/api'

const columns: Column<TeachingUnit>[] = [
  { key: 'code', label: 'Code', icon: Hash, render: (row) => <span className="font-mono text-[11px] text-muted">{row.code}</span> },
  { key: 'name', label: 'Unité d’enseignement', icon: BookOpen, render: (row) => <span className="font-medium text-ink">{row.name}</span> },
  {
    key: 'credits',
    label: 'Crédits',
    icon: Layers3,
    render: (row) => <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700">{row.credits}</span>,
  },
  { key: 'teacher', label: 'Responsable', icon: GraduationCap, render: (row) => <span className="text-muted">{row.teacher}</span> },
]

export function TeachingUnitsPage() {
  const { user } = useAuth()
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<TeachingUnit | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({ code: '', name: '', credits: '3', teacher: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const canCreate = user?.role === 'ADMIN' || user?.role === 'PERSONNEL'
  const { result, error: loadError, refresh } = useResource<TeachingUnit>('/teaching-units/', { page, page_size: 6, q })

  const onCreate = async () => {
    setBusy(true)
    setError(null)
    try {
      await createResource<TeachingUnit>('/teaching-units/', {
        ...form,
        credits: Number(form.credits),
      })
      setModalOpen(false)
      setForm({ code: '', name: '', credits: '3', teacher: '' })
      refresh()
    } catch (reason: unknown) {
      setError(reason instanceof ApiError ? reason.message : 'Création impossible.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <ResourceHeader
        title="Unités d’enseignement"
        description="Catalogue des UE, crédits et responsables."
        count={result?.pagination?.count}
        action={canCreate ? (
          <button type="button" onClick={() => setModalOpen(true)} className="rounded-xl bg-brand-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-600">
            Nouvelle UE
          </button>
        ) : undefined}
      />
      <FilterBar
        value={q}
        onChange={(value) => {
          setQ(value)
          setPage(1)
        }}
        placeholder="Rechercher une UE ou un responsable"
        label="Rechercher une UE"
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
        onSelect={setSelected}
        onPageChange={setPage}
        rowLabel={(row) => `Voir l'UE ${row.code}`}
      />
      {selected ? (
        <DetailDrawer
          title={selected.name}
          subtitle="Unité d’enseignement"
          onClose={() => setSelected(null)}
          info={[
            { label: 'Code', value: selected.code },
            { label: 'Crédits', value: selected.credits },
            { label: 'Responsable', value: selected.teacher },
          ]}
        />
      ) : null}
      {modalOpen ? (
        <FormModal
          title="Nouvelle unité d’enseignement"
          submitLabel="Créer l’UE"
          busy={busy}
          error={error}
          onClose={() => setModalOpen(false)}
          onSubmit={onCreate}
        >
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-ink">Code</span>
            <input value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value })} required className="w-full rounded-xl border border-line px-3 py-2.5 text-sm outline-none focus:border-brand-400" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-ink">Nom</span>
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required className="w-full rounded-xl border border-line px-3 py-2.5 text-sm outline-none focus:border-brand-400" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-ink">Crédits</span>
              <input type="number" min="1" max="30" value={form.credits} onChange={(event) => setForm({ ...form, credits: event.target.value })} className="w-full rounded-xl border border-line px-3 py-2.5 text-sm outline-none focus:border-brand-400" />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-ink">Responsable</span>
              <input value={form.teacher} onChange={(event) => setForm({ ...form, teacher: event.target.value })} className="w-full rounded-xl border border-line px-3 py-2.5 text-sm outline-none focus:border-brand-400" />
            </label>
          </div>
        </FormModal>
      ) : null}
    </div>
  )
}
