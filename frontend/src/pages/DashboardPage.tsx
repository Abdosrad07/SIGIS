import { useEffect, useState } from 'react'
import { DashboardView } from '../components/dashboard/DashboardView'
import { useAuth } from '../context/useAuth'
import { fetchDashboard } from '../services/dashboard'
import { ApiError } from '../types/api'
import type { DashboardPayload } from '../types/api'

export function DashboardPage() {
  const { user } = useAuth()
  const [data, setData] = useState<DashboardPayload | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    fetchDashboard()
      .then((payload) => {
        if (active) setData(payload)
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(reason instanceof ApiError ? reason.message : 'Impossible de charger le tableau de bord.')
        }
      })
    return () => {
      active = false
    }
  }, [])

  if (error) {
    return (
      <div className="rounded-2xl border border-red-100 bg-red-50 p-6 text-sm text-red-700">
        {error}
      </div>
    )
  }

  if (!data || !user) {
    return (
      <div className="space-y-4" aria-busy="true">
        <div className="h-16 w-1/3 animate-pulse rounded-xl bg-line" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((key) => (
            <div key={key} className="h-32 animate-pulse rounded-2xl bg-line" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-2xl bg-line" />
      </div>
    )
  }

  return <DashboardView data={data} user={user} />
}
