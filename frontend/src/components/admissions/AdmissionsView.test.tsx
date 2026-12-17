import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { AdmissionsView } from './AdmissionsView'
import { academicYears, admissionsFixture } from '../../mocks/fixtures'
import type { AdmissionFilters } from '../../types/api'

const filters: AdmissionFilters = { page: 1, page_size: 6, status: '', academic_year: '', q: '' }

const props = {
  admissions: admissionsFixture.slice(0, 3),
  pagination: { count: 12, page: 1, page_size: 6, next: '?page=2', previous: null },
  filters,
  years: academicYears,
  onChange: vi.fn(),
  onReset: vi.fn(),
  onSelect: vi.fn(),
  onNew: vi.fn(),
}

describe('AdmissionsView', () => {
  it('affiche la liste et les filtres regroupes', () => {
    render(<AdmissionsView {...props} role="ADMIN" />)

    expect(screen.getByRole('heading', { name: 'Admissions' })).toBeInTheDocument()
    expect(screen.getByText('Awa Mballa')).toBeInTheDocument()
    expect(screen.getByLabelText('Rechercher une admission')).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Filtrer par statut' })).toBeInTheDocument()
    expect(screen.getByLabelText('Filtrer par année académique')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Nouvelle demande/ })).not.toBeInTheDocument()
  })

  it('propose la creation uniquement aux etudiants', () => {
    render(<AdmissionsView {...props} role="ETUDIANT" />)

    expect(screen.getByRole('button', { name: /Nouvelle demande/ })).toBeInTheDocument()
  })
})
