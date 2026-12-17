import { useState } from 'react'
import { BookOpen, CalendarDays, CheckCircle2, UserRound } from 'lucide-react'
import { DetailDrawer } from '../components/common/DetailDrawer'
import { FilterBar } from '../components/common/FilterBar'
import { FormModal } from '../components/common/FormModal'
import { ResourceHeader } from '../components/common/ResourceHeader'
import { ResourceTable, type Column } from '../components/common/ResourceTable'
import { useAuth } from '../context/useAuth'
import { useResource } from '../hooks/useResource'
import { academicYears, studentsFixture, teachingUnitsFixture } from '../mocks/fixtures'
import { createResource } from '../services/resources'
import { ApiError } from '../types/api'
import type { Enrollment } from '../types/api'

const columns: Column<Enrollment>[] = [
  { key: 'student', label: 'Étudiant', icon: UserRound, render: (row) => <span className="font-medium text-ink">{row.student_name}</span> },
  { key: 'unit', label: 'Unité d’enseignement', icon: BookOpen, render: (row) => <span className="text-muted">{row.unit_name}</span> },
  { key: 'year', label: 'Année', icon: CalendarDays, render: (row) => <span className="font-medium text-ink">{row.academic_year}</span> },
  {
    key: 'status',
    label: 'Statut',
    icon: CheckCircle2,
    render: (row) => (
      <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${row.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-600'}`}>
        {row.status === 'ACTIVE' ? 'Active' : 'Clôturée'}
      </span>
    ),
  },
]

export function EnrollmentsPage() {
  const { user } = useAuth()
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<Enrollment | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({
    student: String(studentsFixture[0]?.id ?? 1),
    teaching_unit: String(teachingUnitsFixture[0]?.id ?? 1),
    academic_year: academicYears[1] ?? '2025-2026',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const isStaff = user?.role === 'ADMIN' || user?.role === 'PERSONNEL'
  const params = { page, page_size: 6, q, ...(isStaff ? {} : { student: user?.id }) }
  const { result, error: loadError, refresh } = useResource<Enrollment>('/enrollments/', params)

  const onCreate = async () => {
    setBusy(true)
    setError(null)
    try {
      await createResource<Enrollment>('/enrollments/', {
        student: Number(form.student),
        teaching_unit: Number(form.teaching_unit),
        academic_year: form.academic_year,
      })
      setModalOpen(false)
      refresh()
    } catch (reason: unknown) {
      setError(reason instanceof ApiError ? reason.message : 'Inscription impossible.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <ResourceHeader
        title={isStaff ? 'Inscriptions' : 'Mes inscriptions'}
        description={isStaff ? 'Inscriptions des étudiants par année académique.' : 'Vos unités d’enseignement par année.'}
        count={result?.pagination?.count}
        action={isStaff ? (
          <button type="button" onClick={() => setModalOpen(true)} className="rounded-xl bg-brand-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-600">
            Inscrire un étudiant
          </button>
        ) : undefined}
      />
      <FilterBar
        value={q}
        onChange={(value) => {
          setQ(value)
          setPage(1)
        }}
        placeholder="Rechercher un étudiant ou une UE"
        label="Rechercher une inscription"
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
        rowLabel={(row) => `Voir l'inscription de ${row.student_name}`}
      />
      {selected ? (
        <DetailDrawer
          title={selected.unit_name}
          subtitle="Inscription"
          onClose={() => setSelected(null)}
          info={[
            { label: 'Étudiant', value: selected.student_name },
            { label: 'Année académique', value: selected.academic_year },
            { label: 'Statut', value: selected.status === 'ACTIVE' ? 'Active' : 'Clôturée' },
          ]}
        />
      ) : null}
      {modalOpen ? (
        <FormModal
          title="Inscrire un étudiant"
          submitLabel="Inscrire"
          busy={busy}
          error={error}
          onClose={() => setModalOpen(false)}
          onSubmit={onCreate}
        >
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-ink">Étudiant</span>
            <select value={form.student} onChange={(event) => setForm({ ...form, student: event.target.value })} className="w-full rounded-xl border border-line px-3 py-2.5 text-sm outline-none focus:border-brand-400">
              {studentsFixture.map((item) => (
                <option key={item.id} value={item.id}>{item.first_name} {item.last_name}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-ink">Unité d’enseignement</span>
            <select value={form.teaching_unit} onChange={(event) => setForm({ ...form, teaching_unit: event.target.value })} className="w-full rounded-xl border border-line px-3 py-2.5 text-sm outline-none focus:border-brand-400">
              {teachingUnitsFixture.map((item) => (
                <option key={item.id} value={item.id}>{item.code} — {item.name}</option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-ink">Année académique</span>
            <select value={form.academic_year} onChange={(event) => setForm({ ...form, academic_year: event.target.value })} className="w-full rounded-xl border border-line px-3 py-2.5 text-sm outline-none focus:border-brand-400">
              {academicYears.map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </label>
        </FormModal>
      ) : null}
    </div>
  )
}
