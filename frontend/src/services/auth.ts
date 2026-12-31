import { get, post } from '../api'
import { ApiError } from '../types/api'
import type { User } from '../types/api'

export async function fetchCurrentUser(): Promise<User | null> {
  try {
    return await get<User>('/users/me/')
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null
    }
    throw error
  }
}

export async function login(username: string, password: string): Promise<User> {
  const result = await post<{ user: User }>('/auth/login/', { username, password })
  return result.user
}

export async function logout(): Promise<void> {
  await post('/auth/logout/')
}
