import type { AdmissionStatus } from '../../types/api'

const styles: Record<AdmissionStatus, { label: string; className: string; dot: string }> = {
  DRAFT: {
    label: 'Brouillon',
    className: 'bg-stone-100 text-stone-600',
    dot: 'bg-stone-400',
  },
  SUBMITTED: {
    label: 'À traiter',
    className: 'bg-amber-50 text-amber-700',
    dot: 'bg-amber-500',
  },
  ACCEPTED: {
    label: 'Acceptée',
    className: 'bg-emerald-50 text-emerald-700',
    dot: 'bg-emerald-500',
  },
  REJECTED: {
    label: 'Rejetée',
    className: 'bg-rose-50 text-rose-700',
    dot: 'bg-rose-500',
  },
}

export function AdmissionStatusBadge({ status }: { status: AdmissionStatus }) {
  const style = styles[status]
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${style.className}`}>
      <span className={`size-1.5 rounded-full ${style.dot}`} />
      {style.label}
    </span>
  )
}
