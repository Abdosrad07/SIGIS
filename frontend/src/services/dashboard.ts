import { get } from '../api'
import type { DashboardPayload } from '../types/api'

export function fetchDashboard(): Promise<DashboardPayload> {
  return get<DashboardPayload>('/dashboard/')
}
