import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { MonthlyActivity } from '../../types/api'

export function EnrollmentChart({ data }: { data: MonthlyActivity[] }) {
  return (
    <div className="h-[228px] w-full" role="img" aria-label="Évolution des inscriptions et admissions par mois">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: -24, bottom: 0 }} barGap={3}>
          <CartesianGrid vertical={false} stroke="#f4ece5" strokeDasharray="4 4" />
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: '#a8a29e' }}
            dy={8}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 11, fill: '#a8a29e' }}
          />
          <Tooltip
            shared={false}
            cursor={{ stroke: '#f98a4e', strokeWidth: 1 }}
            wrapperStyle={{ zIndex: 30, outline: 'none' }}
            content={(props) => {
              if (!props.active || !props.payload?.length) return null
              const item = props.payload[0]
              return (
                <div className="rounded-xl bg-ink px-3 py-2 text-xs text-white shadow-[0_10px_30px_rgba(28,25,23,0.25)]">
                  <p className="text-[11px] text-white/60">{String(props.label ?? '')}</p>
                  <p className="mt-1 flex items-center gap-2 font-semibold">
                    <span className="size-2 rounded-full" style={{ backgroundColor: item.color }} />
                    {String(item.name ?? '')} · {String(item.value ?? '')}
                  </p>
                </div>
              )
            }}
          />
          <Bar dataKey="enrolled" name="Inscrits" fill="#f98a4e" radius={[6, 6, 0, 0]} maxBarSize={24} />
          <Bar dataKey="admitted" name="Admis" fill="#7fa98f" radius={[6, 6, 0, 0]} maxBarSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
