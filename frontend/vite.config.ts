import type { IncomingMessage, ServerResponse } from 'node:http'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { loadEnv, type Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import {
  academicYears,
  admissionsFixture,
  dashboardFixture,
  demoUser,
  documentsFixture,
  enrollmentsFixture,
  gradesFixture,
  studentsFixture,
  teachingUnitsFixture,
  transcriptsFixture,
  usersByRole,
} from './src/mocks/fixtures.ts'
import type {
  Admission,
  AdmissionStatus,
  Enrollment,
  StudentDocument,
  TeachingUnit,
} from './src/types/api.ts'

function respond(res: ServerResponse, data: unknown, status = 200) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.end(JSON.stringify(data))
}

function errorResponse(res: ServerResponse, status: number, code: string, message: string) {
  respond(res, { success: false, error: { code, message }, meta: {} }, status)
}

async function readBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = []
  for await (const chunk of req) {
    chunks.push(Buffer.from(chunk))
  }
  if (chunks.length === 0) return {}
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as Record<string, unknown>
  } catch {
    return {}
  }
}

function serveList<T>(
  res: ServerResponse,
  list: T[],
  url: URL,
  searchKeys: string[],
  pageSize = 6,
) {
  let items = [...list]
  const record = (item: T) => item as unknown as Record<string, unknown>

  const studentId = url.searchParams.get('student')
  if (studentId) items = items.filter((item) => Number(record(item).student) === Number(studentId))

  const query = url.searchParams.get('q')?.toLowerCase()
  if (query) {
    items = items.filter((item) =>
      searchKeys.some((key) => String(record(item)[key] ?? '').toLowerCase().includes(query)),
    )
  }

  const sort = url.searchParams.get('sort')
  if (sort) {
    const direction = url.searchParams.get('order') === 'asc' ? 1 : -1
    items.sort((a, b) => {
      const left = String(record(a)[sort] ?? '')
      const right = String(record(b)[sort] ?? '')
      return left.localeCompare(right) * direction
    })
  }

  const page = Math.max(1, Number(url.searchParams.get('page') ?? 1))
  const size = Math.min(50, Math.max(1, Number(url.searchParams.get('page_size') ?? pageSize)))
  const start = (page - 1) * size
  const data = items.slice(start, start + size)

  respond(res, {
    success: true,
    data,
    meta: {
      pagination: {
        count: items.length,
        page,
        page_size: size,
        next: start + size < items.length ? page + 1 : null,
        previous: page > 1 ? page - 1 : null,
      },
    },
  })
}

const statusTransitions: Record<AdmissionStatus, AdmissionStatus[]> = {
  DRAFT: ['SUBMITTED'],
  SUBMITTED: ['ACCEPTED', 'REJECTED'],
  ACCEPTED: [],
  REJECTED: [],
}

function mockApiPlugin(): Plugin {
  const admissions: Admission[] = admissionsFixture.map((item) => ({ ...item }))
  const students = studentsFixture.map((item) => ({ ...item }))
  const documents = documentsFixture.map((item) => ({ ...item }))
  const units = teachingUnitsFixture.map((item) => ({ ...item }))
  const enrollments = enrollmentsFixture.map((item) => ({ ...item }))
  const grades = gradesFixture.map((item) => ({ ...item }))
  const transcripts = transcriptsFixture.map((item) => ({ ...item }))

  return {
    name: 'sigis-mock-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? '/', 'http://localhost')
        const path = url.pathname
        if (!path.startsWith('/api/v1/')) {
          next()
          return
        }

        const method = req.method ?? 'GET'

        if (path === '/api/v1/users/me/' && method === 'GET') {
          respond(res, { success: true, data: demoUser, meta: {} })
          return
        }

        if (path === '/api/v1/auth/login/' && method === 'POST') {
          const body = await readBody(req)
          if (!body.username || !body.password) {
            errorResponse(res, 400, 'VALIDATION_ERROR', 'Les identifiants sont invalides.')
            return
          }
          if (body.password === 'mauvais-mot-de-passe') {
            errorResponse(res, 401, 'AUTHENTICATION_FAILED', 'Identifiants invalides.')
            return
          }
          respond(res, { success: true, data: { user: demoUser }, meta: {} })
          return
        }

        if (path === '/api/v1/auth/logout/' && method === 'POST') {
          respond(res, { success: true, data: {}, meta: {} })
          return
        }

        if (path === '/api/v1/dashboard/' && method === 'GET') {
          respond(res, { success: true, data: dashboardFixture, meta: {} })
          return
        }

        if (path === '/api/v1/admissions/' && method === 'GET') {
          let list = [...admissions]

          const applicant = url.searchParams.get('applicant')
          if (applicant) list = list.filter((item) => String(item.applicant) === applicant)

          const status = url.searchParams.get('status')
          if (status && status !== 'ALL') list = list.filter((item) => item.status === status)

          const academicYear = url.searchParams.get('academic_year')
          if (academicYear && academicYear !== 'ALL') {
            list = list.filter((item) => item.academic_year === academicYear)
          }

          const query = url.searchParams.get('q')?.toLowerCase()
          if (query) {
            list = list.filter((item) =>
              item.applicant_name.toLowerCase().includes(query) || String(item.id).includes(query),
            )
          }

          if (url.searchParams.get('sort') === 'submitted_at') {
            const direction = url.searchParams.get('order') === 'asc' ? 1 : -1
            list.sort((a, b) => {
              if (!a.submitted_at && !b.submitted_at) return b.id - a.id
              if (!a.submitted_at) return 1
              if (!b.submitted_at) return -1
              return (
                (new Date(a.submitted_at).getTime() - new Date(b.submitted_at).getTime()) * direction
              )
            })
          } else {
            list.sort((a, b) => b.id - a.id)
          }

          const page = Math.max(1, Number(url.searchParams.get('page') ?? 1))
          const pageSize = Math.min(50, Math.max(1, Number(url.searchParams.get('page_size') ?? 6)))
          const start = (page - 1) * pageSize
          const data = list.slice(start, start + pageSize)

          respond(res, {
            success: true,
            data,
            meta: {
              pagination: {
                count: list.length,
                page,
                page_size: pageSize,
                next: start + pageSize < list.length ? page + 1 : null,
                previous: page > 1 ? page - 1 : null,
              },
            },
          })
          return
        }

        if (path === '/api/v1/admissions/' && method === 'POST') {
          const body = await readBody(req)
          const academicYear = String(body.academic_year ?? '')
          const applicantId = Number(body.applicant ?? demoUser.id)
          if (!academicYears.includes(academicYear)) {
            errorResponse(res, 400, 'VALIDATION_ERROR', 'Année académique invalide.')
            return
          }
          if (admissions.some((item) => item.applicant === applicantId && item.academic_year === academicYear)) {
            errorResponse(res, 409, 'CONFLICT', 'Vous avez déjà une admission pour cette année académique.')
            return
          }
          const applicant = Object.values(usersByRole).find((item) => item.id === applicantId) ?? demoUser
          const created: Admission = {
            id: Math.max(...admissions.map((item) => item.id)) + 1,
            applicant: applicantId,
            applicant_name: `${applicant.first_name} ${applicant.last_name}`,
            academic_year: academicYear,
            status: 'DRAFT',
            submitted_at: null,
            created_at: new Date().toISOString(),
          }
          admissions.unshift(created)
          respond(res, { success: true, data: created, meta: {} }, 201)
          return
        }

        const detailMatch = path.match(/^\/api\/v1\/admissions\/(\d+)\/$/)
        if (detailMatch && method === 'GET') {
          const admission = admissions.find((item) => item.id === Number(detailMatch[1]))
          if (!admission) {
            errorResponse(res, 404, 'NOT_FOUND', 'Admission introuvable.')
            return
          }
          respond(res, { success: true, data: admission, meta: {} })
          return
        }

        const statusMatch = path.match(/^\/api\/v1\/admissions\/(\d+)\/status\/$/)
        if (statusMatch && method === 'PATCH') {
          const admission = admissions.find((item) => item.id === Number(statusMatch[1]))
          if (!admission) {
            errorResponse(res, 404, 'NOT_FOUND', 'Admission introuvable.')
            return
          }
          const body = await readBody(req)
          const nextStatus = String(body.status ?? '') as AdmissionStatus
          if (!statusTransitions[admission.status].includes(nextStatus)) {
            errorResponse(res, 400, 'INVALID_TRANSITION', 'Transition de statut interdite.')
            return
          }
          admission.status = nextStatus
          if (nextStatus === 'SUBMITTED') admission.submitted_at = new Date().toISOString()
          respond(res, { success: true, data: admission, meta: {} })
          return
        }

        if (path === '/api/v1/students/' && method === 'GET') {
          serveList(res, students, url, ['matricule', 'first_name', 'last_name', 'email'])
          return
        }

        if (path === '/api/v1/documents/' && method === 'GET') {
          serveList(res, documents, url, ['title', 'student_name', 'file_name'])
          return
        }

        if (path === '/api/v1/documents/' && method === 'POST') {
          const body = await readBody(req)
          const student = students.find((item) => item.id === Number(body.student))
          const created: StudentDocument = {
            id: Math.max(...documents.map((item) => item.id)) + 1,
            title: String(body.title ?? 'Document'),
            student: student?.id ?? demoUser.id,
            student_name: student ? `${student.first_name} ${student.last_name}` : 'Candidat',
            file_name: String(body.file_name ?? 'document.pdf'),
            size: Number(body.size ?? 0),
            uploaded_at: new Date().toISOString(),
            status: 'PENDING',
          }
          documents.unshift(created)
          respond(res, { success: true, data: created, meta: {} }, 201)
          return
        }

        const documentStatusMatch = path.match(/^\/api\/v1\/documents\/(\d+)\/status\/$/)
        if (documentStatusMatch && method === 'PATCH') {
          const document = documents.find((item) => item.id === Number(documentStatusMatch[1]))
          if (!document) {
            errorResponse(res, 404, 'NOT_FOUND', 'Document introuvable.')
            return
          }
          const body = await readBody(req)
          document.status = body.status === 'VALIDATED' || body.status === 'REJECTED' ? body.status : 'PENDING'
          respond(res, { success: true, data: document, meta: {} })
          return
        }

        if (path === '/api/v1/teaching-units/' && method === 'GET') {
          serveList(res, units, url, ['code', 'name', 'teacher'])
          return
        }

        if (path === '/api/v1/teaching-units/' && method === 'POST') {
          const body = await readBody(req)
          const created: TeachingUnit = {
            id: Math.max(...units.map((item) => item.id)) + 1,
            code: String(body.code ?? ''),
            name: String(body.name ?? ''),
            credits: Number(body.credits ?? 0),
            teacher: String(body.teacher ?? 'Non assigné'),
          }
          units.unshift(created)
          respond(res, { success: true, data: created, meta: {} }, 201)
          return
        }

        if (path === '/api/v1/enrollments/' && method === 'GET') {
          serveList(res, enrollments, url, ['student_name', 'unit_name', 'academic_year'])
          return
        }

        if (path === '/api/v1/enrollments/' && method === 'POST') {
          const body = await readBody(req)
          const student = students.find((item) => item.id === Number(body.student))
          const unit = units.find((item) => item.id === Number(body.teaching_unit))
          const created: Enrollment = {
            id: Math.max(...enrollments.map((item) => item.id)) + 1,
            student: student?.id ?? demoUser.id,
            student_name: student ? `${student.first_name} ${student.last_name}` : 'Étudiant',
            teaching_unit: unit?.id ?? 0,
            unit_name: unit?.name ?? 'UE inconnue',
            academic_year: String(body.academic_year ?? '2026-2027'),
            status: 'ACTIVE',
          }
          enrollments.unshift(created)
          respond(res, { success: true, data: created, meta: {} }, 201)
          return
        }

        if (path === '/api/v1/grades/' && method === 'GET') {
          serveList(res, grades, url, ['student_name', 'unit_name'])
          return
        }

        const gradeMatch = path.match(/^\/api\/v1\/grades\/(\d+)\/$/)
        if (gradeMatch && method === 'PATCH') {
          const grade = grades.find((item) => item.id === Number(gradeMatch[1]))
          if (!grade) {
            errorResponse(res, 404, 'NOT_FOUND', 'Note introuvable.')
            return
          }
          const body = await readBody(req)
          const value = Number(body.value)
          if (!Number.isFinite(value) || value < 0 || value > 20) {
            errorResponse(res, 400, 'VALIDATION_ERROR', 'La note doit être comprise entre 0 et 20.')
            return
          }
          grade.value = value.toFixed(2)
          grade.updated_at = new Date().toISOString()
          respond(res, { success: true, data: grade, meta: {} })
          return
        }

        if (path === '/api/v1/transcripts/' && method === 'GET') {
          serveList(res, transcripts, url, ['student_name', 'academic_year'])
          return
        }

        if (path === '/api/v1/users/me/' && method === 'PATCH') {
          const body = await readBody(req)
          demoUser.first_name = String(body.first_name ?? demoUser.first_name)
          demoUser.last_name = String(body.last_name ?? demoUser.last_name)
          demoUser.email = String(body.email ?? demoUser.email)
          respond(res, { success: true, data: demoUser, meta: {} })
          return
        }

        errorResponse(res, 404, 'NOT_FOUND', 'Endpoint non disponible en mode mock.')
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const useMock = (env.VITE_USE_MOCK_API ?? 'true') === 'true'

  return {
    plugins: [tailwindcss(), react(), ...(useMock ? [mockApiPlugin()] : [])],
    server: useMock ? undefined : { proxy: { '/api': 'http://127.0.0.1:8000' } },
    test: {
      environment: 'jsdom',
      setupFiles: './src/test/setup.ts',
    },
  }
})
