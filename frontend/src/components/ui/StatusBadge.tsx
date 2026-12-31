import type { ActivityStatus } from '../../types/api'

const styles: Record<ActivityStatus, { label: string; className: string; dot: string }> = {
  SUCCESS: {
    label: 'Terminé',
    className: 'bg-emerald-50 text-emerald-700',
    dot: 'bg-emerald-500',
  },
  PENDING: {
    label: 'En attente',
    className: 'bg-amber-50 text-amber-700',
    dot: 'bg-amber-500',
  },
  PROGRESS: {
    label: 'En cours',
    className: 'bg-brand-50 text-brand-700',
    dot: 'bg-brand-500',
  },
}

export function StatusBadge({ status }: { status: ActivityStatus }) {
  const style = styles[status]
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${style.className}`}>
      <span className={`size-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  )
}
