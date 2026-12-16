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
  const trendTone = kpi.trend === 'up'
    ? featured ? 'text-emerald-100' : 'text-emerald-500'
    : featured ? 'text-rose-100' : 'text-rose-500'

  return (
    <article
      className={`relative flex min-h-[152px] flex-col justify-between overflow-hidden rounded-2xl border p-4 transition-shadow duration-300 ${
        featured
          ? 'border-brand-500 bg-brand-500 text-white shadow-[0_8px_20px_rgba(249,138,78,0.25)] hover:shadow-[0_20px_44px_-12px_rgba(249,138,78,0.38)]'
          : 'border-line bg-white text-ink shadow-[0_1px_2px_rgba(28,25,23,0.03)] hover:shadow-[0_20px_44px_-14px_rgba(28,25,23,0.18)]'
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
        <p className="text-[32px] font-semibold leading-none tracking-tight">{kpi.value}</p>
        <p className={`mt-2 flex items-center gap-1 text-xs font-semibold ${trendTone}`}>
          <TrendIcon size={14} strokeWidth={2.4} />
          <span>{kpi.delta}</span>
        </p>
        <p className={`mt-0.5 text-[11px] ${featured ? 'text-white/60' : 'text-muted/70'}`}>
          sur la période
        </p>
      </div>
    </article>
  )
}
