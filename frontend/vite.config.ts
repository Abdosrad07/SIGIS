import type { IncomingMessage, ServerResponse } from 'node:http'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { loadEnv, type Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import { dashboardFixture, demoUser } from './src/mocks/fixtures.ts'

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

function mockApiPlugin(): Plugin {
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
          const status = url.searchParams.get('status')
          const data = dashboardFixture.activities.map((activity, index) => ({
            id: index + 1,
            applicant_name: activity.student,
            academic_year: dashboardFixture.period,
            status: status ?? activity.status,
            submitted_at: activity.date,
          }))
          respond(res, {
            success: true,
            data,
            meta: {
              pagination: { count: data.length, page: 1, page_size: 20, next: null, previous: null },
            },
          })
          return
        }

        if (path === '/api/v1/students/' && method === 'GET') {
          const data = dashboardFixture.activities.map((activity, index) => ({
            id: index + 1,
            matricule: `SIGIS-2026-${String(index + 1).padStart(3, '0')}`,
            first_name: activity.student.split(' ')[0],
            last_name: activity.student.split(' ')[1] ?? '',
          }))
          respond(res, {
            success: true,
            data,
            meta: {
              pagination: {
                count: data.length,
                page: 1,
                page_size: 20,
                next: null,
                previous: null,
              },
            },
          })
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
