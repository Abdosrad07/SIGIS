import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { StatusSlice } from '../../types/api'

export function StatusDonut({ data }: { data: StatusSlice[] }) {
  const total = data.reduce((sum, slice) => sum + slice.value, 0)

  return (
    <div className="relative h-[176px] w-full" role="img" aria-label="Répartition des admissions par statut">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={54}
            outerRadius={76}
            paddingAngle={3}
            cornerRadius={6}
            stroke="none"
          >
            {data.map((slice) => (
              <Cell key={slice.name} fill={slice.fill} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              borderRadius: 12,
              border: '1px solid #f1e8e0',
              fontSize: 12,
              boxShadow: '0 8px 24px rgba(28,25,23,0.08)',
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="text-2xl font-semibold tracking-tight text-ink">{total}</p>
          <p className="text-[11px] text-muted">admissions</p>
        </div>
      </div>
    </div>
  )
}
