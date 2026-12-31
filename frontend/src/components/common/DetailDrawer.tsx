import type { ReactNode } from 'react'
import { X } from 'lucide-react'

interface DetailDrawerProps {
  title: string
  subtitle: string
  badge?: ReactNode
  info: { label: string; value: ReactNode }[]
  onClose: () => void
  children?: ReactNode
  footer?: ReactNode
}

export function DetailDrawer({ title, subtitle, badge, info, onClose, children, footer }: DetailDrawerProps) {
  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <button type="button" aria-label="Fermer le détail" onClick={onClose} className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative z-50 flex h-full w-full max-w-md flex-col overflow-y-auto bg-white shadow-[-20px_0_60px_rgba(28,25,23,0.16)]"
      >
        <header className="flex items-start justify-between gap-3 border-b border-line px-6 py-5">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">{subtitle}</p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink">{title}</h2>
          </div>
          <button type="button" onClick={onClose} aria-label="Fermer" className="grid size-8 place-items-center rounded-lg border border-line text-muted hover:text-ink">
            <X size={16} strokeWidth={2} />
          </button>
        </header>

        <div className="flex-1 space-y-6 px-6 py-6">
          {badge}
          {children}
          <section className="rounded-2xl border border-line bg-canvas p-4">
            <dl className="space-y-2.5 text-xs">
              {info.map((item) => (
                <div key={item.label} className="flex justify-between gap-3">
                  <dt className="text-muted">{item.label}</dt>
                  <dd className="text-right font-medium text-ink">{item.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        </div>

        {footer ? <footer className="border-t border-line bg-white px-6 py-4">{footer}</footer> : null}
      </aside>
    </div>
  )
}
