import { useEffect, useState } from 'react'
import { fetchResource } from '../services/resources'
import { ApiError } from '../types/api'
import type { Pagination } from '../types/api'

export function useResource<T>(path: string, params: Record<string, unknown>) {
  const [result, setResult] = useState<{ items: T[]; pagination: Pagination | undefined } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [version, setVersion] = useState(0)
  const key = JSON.stringify(params)

  useEffect(() => {
    let active = true
    fetchResource<T>(path, JSON.parse(key) as Record<string, unknown>)
      .then((response) => {
        if (!active) return
        setResult(response)
        setError(null)
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof ApiError ? reason.message : 'Chargement impossible.')
      })
    return () => {
      active = false
    }
  }, [path, key, version])

  return { result, error, refresh: () => setVersion((value) => value + 1) }
}
