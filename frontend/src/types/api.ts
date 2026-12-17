export type Role = 'ADMIN' | 'PERSONNEL' | 'ENSEIGNANT' | 'ETUDIANT'

export type Trend = 'up' | 'down'

export interface Pagination {
  count: number
  page: number
  page_size: number
  next: string | null
  previous: string | null
}

export interface ApiMeta {
  pagination?: Pagination
}

export interface ApiResponse<T> {
  success: true
  data: T
  meta: ApiMeta
}

export interface ApiErrorBody {
  success: false
  error: {
    code: string
    message: string
    fields?: Record<string, string[]>
  }
  meta: ApiMeta
}

export class ApiError extends Error {
  readonly code: string
  readonly fields: Record<string, string[]>
  readonly status: number

  constructor(
    message: string,
    code: string,
    fields: Record<string, string[]> = {},
    status = 0,
  ) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.fields = fields
    this.status = status
  }
}

export interface User {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  role: Role
  date_joined: string
}

export type AdmissionStatus = 'DRAFT' | 'SUBMITTED' | 'ACCEPTED' | 'REJECTED'

export interface Admission {
  id: number
  applicant: number
  applicant_name: string
  academic_year: string
  academic_year_label?: string
  status: AdmissionStatus
  submitted_at: string | null
  created_at: string
}

export interface AdmissionFilters {
  page?: number
  page_size?: number
  status?: AdmissionStatus | ''
  academic_year?: string
  q?: string
  applicant?: number
  sort?: 'submitted_at' | ''
  order?: 'asc' | 'desc'
}

export type KpiIcon = 'inbox' | 'users' | 'file' | 'book'

export interface Kpi {
  key: string
  label: string
  value: string
  delta: string
  trend: Trend
  icon: KpiIcon
}

export interface MonthlyActivity {
  month: string
  enrolled: number
  admitted: number
}

export type ActivityStatus = 'SUCCESS' | 'PENDING' | 'PROGRESS'

export interface Activity {
  id: number
  student: string
  initials: string
  action: string
  status: ActivityStatus
  date: string
}

export interface PendingDocument {
  id: number
  title: string
  student: string
  date: string
}

export interface StudentRecord {
  id: number
  matricule: string
  first_name: string
  last_name: string
  email: string
  academic_year: string
  documents_count: number
}

export type DocumentStatus = 'PENDING' | 'VALIDATED' | 'REJECTED'

export interface StudentDocument {
  id: number
  title: string
  student: number
  student_name: string
  file_name: string
  size: number
  uploaded_at: string
  status: DocumentStatus
}

export interface TeachingUnit {
  id: number
  code: string
  name: string
  credits: number
  teacher: string
}

export interface Enrollment {
  id: number
  student: number
  student_name: string
  teaching_unit: number
  unit_name: string
  academic_year: string
  status: 'ACTIVE' | 'CLOSED'
}

export interface Grade {
  id: number
  enrollment: number
  student_name: string
  unit_name: string
  value: string
  updated_at: string
}

export interface TranscriptLine {
  code: string
  name: string
  credits: number
  value: string
}

export interface Transcript {
  id: number
  student: number
  student_name: string
  academic_year: string
  average: string
  credits: number
  lines: TranscriptLine[]
}

export interface StatusSlice {
  name: string
  value: number
  fill: string
}

export interface DashboardPayload {
  period: string
  kpis: Record<Role, Kpi[]>
  monthly: MonthlyActivity[]
  activities: Activity[]
  pendingDocuments: PendingDocument[]
  admissionStatus: StatusSlice[]
}
