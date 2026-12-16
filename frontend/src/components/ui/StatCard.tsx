import { BookOpen, FileText, Inbox, TrendingDown, TrendingUp, Users } from 'lucide-react'
import type { Kpi, KpiIcon } from '../../types/api'

const icons: Record<KpiIcon, typeof Inbox> = {
  inbox: Inbox,
  users: Users,
  file: FileText,
  book: BookOpen,
}

const iconTones: Record<KpiIcon, string> = {
  inbox: 'bg-brand-50 text-brand-700',
  users: 'bg-sage-50 text-sage-700',
  file: 'bg-clay-50 text-clay-700',
  book: 'bg-canvas text-ink',
}

export function StatCard({ kpi, featured = false }: { kpi: Kpi; featured?: boolean }) {
  const Icon = icons[kpi.icon]
  const TrendIcon = kpi.trend === 'up' ? TrendingUp : TrendingDown

  return (
    <article
      className={`relative flex min-h-[132px] flex-col justify-between overflow-hidden rounded-2xl border p-4 transition-shadow hover:shadow-md ${
        featured
          ? 'border-brand-500 bg-brand-500 text-white shadow-[0_8px_20px_rgba(249,138,78,0.25)]'
          : 'border-line bg-white text-ink'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className={`text-xs font-medium ${featured ? 'text-white/80' : 'text-muted'}`}>
          {kpi.label}
        </span>
        <span
          className={`grid size-7 shrink-0 place-items-center rounded-lg ${
            featured ? 'bg-white/20 text-white' : iconTones[kpi.icon]
          }`}
        >
          <Icon size={15} strokeWidth={1.8} />
        </span>
      </div>
      <div>
        <p className="text-2xl font-semibold tracking-tight">{kpi.value}</p>
        <p className={`mt-1 flex items-center gap-1 text-[11px] ${featured ? 'text-white/85' : 'text-muted'}`}>
          <TrendIcon size={12} strokeWidth={2} />
          <span className="font-medium">{kpi.delta}</span>
          <span className={featured ? 'text-white/60' : 'text-muted/70'}>sur la période</span>
        </p>
      </div>
    </article>
  )
}
