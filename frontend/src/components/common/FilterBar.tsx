import type { ReactNode } from 'react'
import { RotateCcw, Search } from 'lucide-react'

interface FilterBarProps {
  value: string
  onChange: (value: string) => void
  placeholder: string
  children?: ReactNode
  onReset?: () => void
  showReset?: boolean
  label?: string
}

export function FilterBar({
  value,
  onChange,
  placeholder,
  children,
  onReset,
  showReset,
  label = 'Rechercher',
}: FilterBarProps) {
  return (
    <section className="rounded-2xl border border-line bg-white p-4" aria-label="Filtres">
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-56 flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={14} strokeWidth={2} />
          <input
            type="search"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={placeholder}
            aria-label={label}
            className="w-full rounded-xl border border-line bg-canvas py-2 pl-9 pr-3 text-xs outline-none placeholder:text-muted/70 focus:border-brand-400 focus:bg-white"
          />
        </label>
        {children}
        {showReset && onReset ? (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium text-muted hover:bg-canvas hover:text-ink"
          >
            <RotateCcw size={13} strokeWidth={2} />
            Réinitialiser
          </button>
        ) : null}
      </div>
    </section>
  )
}
