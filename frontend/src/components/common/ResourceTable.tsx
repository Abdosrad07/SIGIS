import type { ReactNode } from 'react'
import { ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react'
import type { Pagination } from '../../types/api'

export interface Column<T> {
  key: string
  label: string
  icon: LucideIcon
  render: (row: T) => ReactNode
  sort?: ReactNode
}

interface ResourceTableProps<T> {
  columns: Column<T>[]
  rows: T[]
  pagination?: Pagination
  onSelect: (row: T) => void
  onPageChange: (page: number) => void
  rowLabel: (row: T) => string
  emptyTitle?: string
  emptyText?: string
  minWidth?: number
}

export function ResourceTable<T>({
  columns,
  rows,
  pagination,
  onSelect,
  onPageChange,
  rowLabel,
  emptyTitle = 'Aucun résultat',
  emptyText = 'Essayez de modifier les filtres.',
  minWidth = 720,
}: ResourceTableProps<T>) {
  const page = pagination?.page ?? 1
  const totalPages = Math.max(1, Math.ceil((pagination?.count ?? 0) / (pagination?.page_size ?? 6)))

  return (
    <section className="overflow-hidden rounded-2xl border border-line bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs" style={{ minWidth }}>
          <thead className="bg-canvas text-[11px] uppercase tracking-wide text-muted">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-4 py-3 font-medium">
                  {column.sort ?? (
                    <span className="inline-flex items-center gap-2">
                      <column.icon size={13} strokeWidth={2} />
                      {column.label}
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-5 py-12 text-center">
                  <p className="text-sm font-medium text-ink">{emptyTitle}</p>
                  <p className="mt-1 text-xs text-muted">{emptyText}</p>
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr
                  key={index}
                  role="button"
                  tabIndex={0}
                  aria-label={rowLabel(row)}
                  onClick={() => onSelect(row)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault()
                      onSelect(row)
                    }
                  }}
                  className="cursor-pointer border-t border-line/70 transition-colors hover:bg-canvas/70 focus:bg-brand-50 focus:outline-none"
                >
                  {columns.map((column) => (
                    <td key={column.key} className="px-4 py-3">{column.render(row)}</td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col items-center gap-3 border-t border-line px-5 py-4">
        <p className="text-xs text-muted">
          Page <span className="font-semibold text-ink">{page}</span> sur {totalPages}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!pagination?.previous}
            aria-label="Page précédente"
            onClick={() => onPageChange(page - 1)}
            className="grid size-9 place-items-center rounded-full bg-black text-white transition-opacity hover:opacity-80 disabled:opacity-30"
          >
            <ChevronLeft size={16} strokeWidth={2.2} />
          </button>
          <button
            type="button"
            disabled={!pagination?.next}
            aria-label="Page suivante"
            onClick={() => onPageChange(page + 1)}
            className="grid size-9 place-items-center rounded-full bg-black text-white transition-opacity hover:opacity-80 disabled:opacity-30"
          >
            <ChevronRight size={16} strokeWidth={2.2} />
          </button>
        </div>
      </div>
    </section>
  )
}
