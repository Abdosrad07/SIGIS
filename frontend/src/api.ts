import axios, { type AxiosError } from 'axios'
import { API_BASE_URL } from './config'
import { ApiError, type ApiErrorBody, type ApiResponse, type Pagination } from './types/api'

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  xsrfCookieName: 'csrftoken',
  xsrfHeaderName: 'X-CSRFToken',
  headers: { 'Content-Type': 'application/json' },
})

export function normalizeApiError(error: AxiosError<ApiErrorBody>): ApiError {
  const payload = error.response?.data
  const status = error.response?.status ?? 0

  if (payload && payload.success === false) {
    return new ApiError(
      payload.error.message,
      payload.error.code,
      payload.error.fields ?? {},
      status,
    )
  }

  if (status > 0) {
    return new ApiError('Une erreur inattendue est survenue.', 'SERVER_ERROR', {}, status)
  }

  return new ApiError('Le serveur est inaccessible.', 'NETWORK_ERROR', {}, status)
}

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorBody>) => Promise.reject(normalizeApiError(error)),
)

export async function get<T>(url: string, params?: Record<string, unknown>): Promise<T> {
  const { data } = await api.get<ApiResponse<T>>(url, { params })
  return data.data
}

export async function post<T>(url: string, body?: unknown): Promise<T> {
  const { data } = await api.post<ApiResponse<T>>(url, body)
  return data.data
}

export async function patch<T>(url: string, body?: unknown): Promise<T> {
  const { data } = await api.patch<ApiResponse<T>>(url, body)
  return data.data
}

export async function getPaginated<T>(
  url: string,
  params?: Record<string, unknown>,
): Promise<{ items: T[]; pagination: Pagination | undefined }> {
  const { data } = await api.get<ApiResponse<T[]>>(url, { params })
  return { items: data.data, pagination: data.meta.pagination }
}
