import { createContext } from 'react'
import type { Role, User } from '../types/api'

export type AuthStatus = 'loading' | 'ready'

export interface AuthContextValue {
  user: User | null
  status: AuthStatus
  canSwitchRole: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
  setRole: (role: Role) => void
  updateProfile: (data: { first_name: string; last_name: string; email: string }) => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)
