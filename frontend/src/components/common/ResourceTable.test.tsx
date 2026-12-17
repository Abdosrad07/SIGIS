import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { UserRound } from 'lucide-react'
import { ResourceTable, type Column } from './ResourceTable'

interface Row {
  name: string
}

const columns: Column<Row>[] = [
  { key: 'name', label: 'Nom', icon: UserRound, render: (row) => row.name },
]

const pagination = { count: 2, page: 1, page_size: 1, next: '?page=2', previous: null }

describe('ResourceTable', () => {
  it('ouvre la ligne au clic et expose la pagination', () => {
    const onSelect = vi.fn()
    const onPageChange = vi.fn()
    render(
      <ResourceTable
        columns={columns}
        rows={[{ name: 'Awa Mballa' }]}
        pagination={pagination}
        onSelect={onSelect}
        onPageChange={onPageChange}
        rowLabel={(row) => `Voir ${row.name}`}
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Voir Awa Mballa' }))
    expect(onSelect).toHaveBeenCalledWith({ name: 'Awa Mballa' })

    expect(
      screen.getByText(
        (_content, element) => element?.tagName === 'P' && element.textContent === 'Page 1 sur 2',
      ),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Page suivante' }))
    expect(onPageChange).toHaveBeenCalledWith(2)
  })
})
