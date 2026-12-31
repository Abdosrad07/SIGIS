import { get, getPaginated, patch, post } from '../api'
import type { Admission, AdmissionFilters, AdmissionStatus } from '../types/api'

export async function fetchAdmissions(filters: AdmissionFilters = {}) {
  return getPaginated<Admission>('/admissions/', filters as Record<string, unknown>)
}

export function fetchAdmission(id: number): Promise<Admission> {
  return get<Admission>(`/admissions/${id}/`)
}

export function createAdmission(academicYear: string, applicantId: number): Promise<Admission> {
  return post<Admission>('/admissions/', { academic_year: academicYear, applicant: applicantId })
}

export function updateAdmissionStatus(id: number, status: AdmissionStatus): Promise<Admission> {
  return patch<Admission>(`/admissions/${id}/status/`, { status })
}
