import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import App from './App'

vi.mock('./services/auth', () => ({
  fetchCurrentUser: vi.fn().mockResolvedValue(null),
  login: vi.fn(),
  logout: vi.fn(),
}))

vi.mock('./services/dashboard', () => ({
  fetchDashboard: vi.fn(),
}))

describe('SIGIS', () => {
  it('redirige un visiteur non connecté vers la connexion', async () => {
    render(<App />)
    expect(await screen.findByRole('heading', { name: 'Content de vous revoir' })).toBeInTheDocument()
  })
})
