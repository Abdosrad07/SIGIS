import { getPaginated, patch, post } from '../api'

export function fetchResource<T>(
  path: string,
  params?: Record<string, unknown>,
) {
  return getPaginated<T>(path, params)
}

export function createResource<T>(path: string, body: unknown): Promise<T> {
  return post<T>(path, body)
}

export function updateResource<T>(path: string, body: unknown): Promise<T> {
  return patch<T>(path, body)
}
