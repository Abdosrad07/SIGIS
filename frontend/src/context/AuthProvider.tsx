import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { patch } from '../api'
import { USE_MOCK_API } from '../config'
import { usersByRole } from '../mocks/fixtures'
import { fetchCurrentUser, login as loginRequest, logout as logoutRequest } from '../services/auth'
import type { Role, User } from '../types/api'
import { AuthContext, type AuthContextValue, type AuthStatus } from './authContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<AuthStatus>('loading')

  useEffect(() => {
    let active = true
    fetchCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser)
      })
      .catch(() => {
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setStatus('ready')
      })
    return () => {
      active = false
    }
  }, [])

  const login = useCallback(async (username: string, password: string) => {
    const currentUser = await loginRequest(username, password)
    setUser(currentUser)
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutRequest()
    } finally {
      setUser(null)
    }
  }, [])

  const setRole = useCallback((role: Role) => {
    if (!USE_MOCK_API) return
    setUser(usersByRole[role])
  }, [])

  const updateProfile = useCallback(async (data: { first_name: string; last_name: string; email: string }) => {
    const updated = await patch<User>('/users/me/', data)
    setUser(updated)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ user, status, canSwitchRole: USE_MOCK_API, login, logout, setRole, updateProfile }),
    [user, status, login, logout, setRole, updateProfile],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
