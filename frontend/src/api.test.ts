import { describe, expect, it } from 'vitest'
import type { AxiosError } from 'axios'
import { normalizeApiError } from './api'
import { ApiError, type ApiErrorBody } from './types/api'

function fakeError(status: number, body?: ApiErrorBody): AxiosError<ApiErrorBody> {
  return {
    response: { status, data: body },
  } as AxiosError<ApiErrorBody>
}

describe('normalizeApiError', () => {
  it('conserve le code et les champs du contrat API', () => {
    const error = normalizeApiError(
      fakeError(400, {
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Les données envoyées sont invalides.',
          fields: { email: ['Ce champ est requis.'] },
        },
        meta: {},
      }),
    )

    expect(error).toBeInstanceOf(ApiError)
    expect(error.code).toBe('VALIDATION_ERROR')
    expect(error.status).toBe(400)
    expect(error.fields.email).toEqual(['Ce champ est requis.'])
  })

  it('transforme une erreur réseau en erreur standard', () => {
    const error = normalizeApiError(fakeError(0))

    expect(error.code).toBe('NETWORK_ERROR')
    expect(error.status).toBe(0)
  })
})
