import type { LucideIcon } from 'lucide-react'

interface PlaceholderPageProps {
  title: string
  description: string
  icon: LucideIcon
}

export function PlaceholderPage({ title, description, icon: Icon }: PlaceholderPageProps) {
  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </header>
      <div className="grid min-h-[320px] place-items-center rounded-2xl border border-dashed border-line bg-white text-center">
        <div>
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
            <Icon size={22} strokeWidth={1.7} />
          </span>
          <p className="mt-4 text-sm font-medium text-ink">Module en cours de construction</p>
          <p className="mt-1 max-w-sm text-xs text-muted">
            L’interface sera branchée sur le contrat API dès que le module correspondant sera disponible.
          </p>
        </div>
      </div>
    </div>
  )
}
