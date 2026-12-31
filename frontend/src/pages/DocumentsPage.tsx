import { useState } from 'react'
import { CalendarDays, FileText, HardDrive, UserRound } from 'lucide-react'
import { DetailDrawer } from '../components/common/DetailDrawer'
import { FilterBar } from '../components/common/FilterBar'
import { FormModal } from '../components/common/FormModal'
import { ResourceHeader } from '../components/common/ResourceHeader'
import { ResourceTable, type Column } from '../components/common/ResourceTable'
import { useAuth } from '../context/useAuth'
import { useResource } from '../hooks/useResource'
import { studentsFixture } from '../mocks/fixtures'
import { createResource, updateResource } from '../services/resources'
import { ApiError } from '../types/api'
import type { DocumentStatus, StudentDocument } from '../types/api'

const statusLabels: Record<DocumentStatus, { label: string; className: string }> = {
  PENDING: { label: 'À valider', className: 'bg-amber-50 text-amber-700' },
  VALIDATED: { label: 'Validé', className: 'bg-emerald-50 text-emerald-700' },
  REJECTED: { label: 'Rejeté', className: 'bg-rose-50 text-rose-700' },
}

const columns: Column<StudentDocument>[] = [
  {
    key: 'title',
    label: 'Document',
    icon: FileText,
    render: (row) => <span className="font-medium text-ink">{row.title}</span>,
  },
  {
    key: 'student',
    label: 'Étudiant',
    icon: UserRound,
    render: (row) => <span className="text-muted">{row.student_name}</span>,
  },
  {
    key: 'file',
    label: 'Fichier',
    icon: HardDrive,
    render: (row) => <span className="font-mono text-[11px] text-muted">{row.file_name}</span>,
  },
  {
    key: 'date',
    label: 'Ajouté le',
    icon: CalendarDays,
    render: (row) => (
      <span className="text-muted">
        {new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(row.uploaded_at))}
      </span>
    ),
  },
  {
    key: 'status',
    label: 'Statut',
    icon: FileText,
    render: (row) => (
      <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${statusLabels[row.status].className}`}>
        {statusLabels[row.status].label}
      </span>
    ),
  },
]

export function DocumentsPage() {
  const { user } = useAuth()
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<StudentDocument | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [fileName, setFileName] = useState('')
  const [studentId, setStudentId] = useState(studentsFixture[0]?.id ?? 1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const isStaff = user?.role === 'ADMIN' || user?.role === 'PERSONNEL'
  const params = { page, page_size: 6, q, ...(isStaff ? {} : { student: user?.id }) }
  const { result, error: loadError, refresh } = useResource<StudentDocument>('/documents/', params)

  const onCreate = async () => {
    setBusy(true)
    setError(null)
    try {
      await createResource<StudentDocument>('/documents/', {
        title,
        student: isStaff ? studentId : user?.id,
        file_name: fileName || 'document.pdf',
        size: 0,
      })
      setModalOpen(false)
      setTitle('')
      setFileName('')
      refresh()
    } catch (reason: unknown) {
      setError(reason instanceof ApiError ? reason.message : 'Téléversement impossible.')
    } finally {
      setBusy(false)
    }
  }

  const onDecision = async (status: DocumentStatus) => {
    if (!selected) return
    setBusy(true)
    setError(null)
    try {
      const updated = await updateResource<StudentDocument>(`/documents/${selected.id}/status/`, { status })
      setSelected(updated)
      refresh()
    } catch (reason: unknown) {
      setError(reason instanceof ApiError ? reason.message : 'Mise à jour impossible.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <ResourceHeader
        title="Documents"
        description="Pièces administratives téléversées et à valider."
        count={result?.pagination?.count}
        action={
          <button
            type="button"
            onClick={() => {
              setError(null)
              setModalOpen(true)
            }}
            className="rounded-xl bg-brand-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand-600"
          >
            Téléverser un document
          </button>
        }
      />
      <FilterBar
        value={q}
        onChange={(value) => {
          setQ(value)
          setPage(1)
        }}
        placeholder="Rechercher un document ou un étudiant"
        label="Rechercher un document"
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
        rowLabel={(row) => `Voir le document ${row.title}`}
      />
      {selected ? (
        <DetailDrawer
          title={selected.title}
          subtitle="Document administratif"
          onClose={() => {
            setSelected(null)
            setError(null)
          }}
          info={[
            { label: 'Étudiant', value: selected.student_name },
            { label: 'Fichier', value: selected.file_name },
            { label: 'Taille', value: `${Math.round(selected.size / 1000)} Ko` },
            { label: 'Statut', value: statusLabels[selected.status].label },
          ]}
          footer={
            isStaff && selected.status === 'PENDING' ? (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onDecision('REJECTED')}
                  disabled={busy}
                  className="flex-1 rounded-xl border border-rose-200 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
                >
                  Refuser
                </button>
                <button
                  type="button"
                  onClick={() => onDecision('VALIDATED')}
                  disabled={busy}
                  className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
                >
                  Valider
                </button>
              </div>
            ) : (
              <p className="text-center text-xs text-muted">Aucune action disponible pour ce document.</p>
            )
          }
        />
      ) : null}
      {modalOpen ? (
        <FormModal
          title="Téléverser un document"
          subtitle="Ajoutez une pièce au dossier de l'étudiant."
          submitLabel="Téléverser"
          busy={busy}
          error={error}
          onClose={() => setModalOpen(false)}
          onSubmit={onCreate}
        >
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-ink">Titre du document</span>
            <input value={title} onChange={(event) => setTitle(event.target.value)} required placeholder="Acte de naissance" className="w-full rounded-xl border border-line px-3 py-2.5 text-sm outline-none focus:border-brand-400" />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-ink">Fichier (nom)</span>
            <input value={fileName} onChange={(event) => setFileName(event.target.value)} placeholder="acte_naissance.pdf" className="w-full rounded-xl border border-line px-3 py-2.5 text-sm outline-none focus:border-brand-400" />
          </label>
          {!isStaff ? (
            <p className="text-[11px] text-muted">Le document sera associé à votre dossier étudiant.</p>
          ) : (
            <label className="block">
              <span className="mb-1.5 block text-xs font-medium text-ink">Étudiant concerné</span>
              <select value={studentId} onChange={(event) => setStudentId(Number(event.target.value))} className="w-full rounded-xl border border-line px-3 py-2.5 text-sm outline-none focus:border-brand-400">
                {studentsFixture.map((student) => (
                  <option key={student.id} value={student.id}>{student.first_name} {student.last_name}</option>
                ))}
              </select>
            </label>
          )}
        </FormModal>
      ) : null}
    </div>
  )
}
