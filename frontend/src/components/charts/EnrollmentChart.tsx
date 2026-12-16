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
            cursor={{ fill: '#fff6ef' }}
            contentStyle={{
              borderRadius: 12,
              border: '1px solid #f1e8e0',
              fontSize: 12,
              boxShadow: '0 8px 24px rgba(28,25,23,0.08)',
            }}
          />
          <Bar dataKey="enrolled" name="Inscrits" fill="#f98a4e" radius={[6, 6, 0, 0]} maxBarSize={24} />
          <Bar dataKey="admitted" name="Admis" fill="#2b2724" radius={[6, 6, 0, 0]} maxBarSize={24} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
