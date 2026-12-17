import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DashboardView } from './DashboardView'
import { dashboardFixture, demoUser } from '../../mocks/fixtures'

describe('DashboardView', () => {
  it('affiche les indicateurs et les panneaux du tableau de bord', () => {
    render(<DashboardView data={dashboardFixture} user={demoUser} />)

    expect(screen.getByText('Admissions en attente')).toBeInTheDocument()
    expect(screen.getByText('Étudiants inscrits')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Évolution des inscriptions' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Statut des admissions' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Activité récente' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Documents en attente' })).toBeInTheDocument()
  })

  it('adapte les indicateurs au rôle étudiant', () => {
    render(<DashboardView data={dashboardFixture} user={{ ...demoUser, role: 'ETUDIANT' }} />)

    expect(screen.getByText('Mes UE inscrites')).toBeInTheDocument()
    expect(screen.queryByText('Admissions en attente')).not.toBeInTheDocument()
  })
})
