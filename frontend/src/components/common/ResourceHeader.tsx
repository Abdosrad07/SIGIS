import type { ReactNode } from 'react'

interface ResourceHeaderProps {
  title: string
  description: string
  count?: number
  action?: ReactNode
}

export function ResourceHeader({ title, description, count, action }: ResourceHeaderProps) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-semibold tracking-tight text-ink">{title}</h1>
          {count !== undefined ? (
            <span className="rounded-full bg-brand-500 px-3 py-1 text-[11px] font-semibold text-white">
              {count} éléments
            </span>
          ) : null}
        </div>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
      {action}
    </header>
  )
}
