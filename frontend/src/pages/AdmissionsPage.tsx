import { useEffect, useState } from 'react'
import { AdmissionDrawer } from '../components/admissions/AdmissionDrawer'
import { AdmissionsView } from '../components/admissions/AdmissionsView'
import { NewAdmissionModal } from '../components/admissions/NewAdmissionModal'
import { useAuth } from '../context/useAuth'
import { academicYears } from '../mocks/fixtures'
import {
  createAdmission,
  fetchAdmissions,
  updateAdmissionStatus,
} from '../services/admissions'
import { ApiError } from '../types/api'
import type { Admission, AdmissionFilters, AdmissionStatus, Pagination, Role } from '../types/api'

const initialFilters: AdmissionFilters = {
  page: 1,
  page_size: 6,
  status: '',
  academic_year: '',
  q: '',
}

function message(reason: unknown) {
  return reason instanceof ApiError ? reason.message : 'Une erreur est survenue.'
}

export function AdmissionsPage() {
  const { user } = useAuth()
  const [filterState, setFilterState] = useState<{ role: Role; value: AdmissionFilters }>({
    role: user?.role ?? 'ADMIN',
    value: initialFilters,
  })
  const filters = filterState.role === user?.role ? filterState.value : initialFilters
  const [result, setResult] = useState<{ items: Admission[]; pagination: Pagination | undefined } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<Admission | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let active = true
    const params: AdmissionFilters = {
      ...filters,
      ...(user?.role === 'ETUDIANT' ? { applicant: user.id } : {}),
    }
    fetchAdmissions(params)
      .then((response) => {
        if (!active) return
        setResult(response)
        setError(null)
      })
      .catch((reason: unknown) => {
        if (active) setError(message(reason))
      })
    return () => {
      active = false
    }
  }, [filters, user?.id, user?.role, version])

  const onChange = (next: Partial<AdmissionFilters>) => {
    if (!user) return
    setFilterState({
      role: user.role,
      value: { ...filters, ...next, page: next.page ?? 1 },
    })
  }

  const onReset = () => {
    if (user) setFilterState({ role: user.role, value: initialFilters })
  }

  const onStatusChange = async (status: AdmissionStatus) => {
    if (!selected) return
    setBusy(true)
    setActionError(null)
    try {
      const updated = await updateAdmissionStatus(selected.id, status)
      setSelected(updated)
      setVersion((value) => value + 1)
    } catch (reason: unknown) {
      setActionError(message(reason))
    } finally {
      setBusy(false)
    }
  }

  const onCreate = async (year: string) => {
    if (!user) return
    setBusy(true)
    setActionError(null)
    try {
      await createAdmission(year, user.id)
      setModalOpen(false)
      setVersion((value) => value + 1)
    } catch (reason: unknown) {
      setActionError(message(reason))
    } finally {
      setBusy(false)
    }
  }

  if (!user) return null

  if (error) {
    return (
      <div className="space-y-5">
        <h1 className="text-3xl font-semibold tracking-tight text-ink">Admissions</h1>
        <div className="rounded-2xl border border-rose-100 bg-rose-50 p-6 text-sm text-rose-700">
          {error}
        </div>
      </div>
    )
  }

  return (
    <>
      <AdmissionsView
        admissions={result?.items ?? []}
        pagination={result?.pagination}
        filters={filters}
        years={academicYears}
        role={user.role}
        onChange={onChange}
        onReset={onReset}
        onSelect={setSelected}
        onNew={() => {
          setActionError(null)
          setModalOpen(true)
        }}
      />

      {selected ? (
        <AdmissionDrawer
          admission={selected}
          role={user.role}
          busy={busy}
          error={actionError}
          onClose={() => {
            setSelected(null)
            setActionError(null)
          }}
          onStatusChange={onStatusChange}
        />
      ) : null}

      {modalOpen ? (
        <NewAdmissionModal
          years={academicYears}
          error={actionError}
          busy={busy}
          onClose={() => {
            setModalOpen(false)
            setActionError(null)
          }}
          onCreate={onCreate}
        />
      ) : null}
    </>
  )
}
