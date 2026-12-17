import { Label, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import type { StatusSlice } from '../../types/api'

export function StatusDonut({ data }: { data: StatusSlice[] }) {
  const total = data.reduce((sum, slice) => sum + slice.value, 0)

  return (
    <div className="h-[176px] w-full" role="img" aria-label="Répartition des admissions par statut">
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
            <Label position="center" fill="#26221f" fontSize={22} fontWeight={600} dy={-6}>
              {total}
            </Label>
            <Label position="center" fill="#8d847d" fontSize={11} dy={16}>
              admissions
            </Label>
          </Pie>
          <Tooltip
            wrapperStyle={{ zIndex: 30, outline: 'none' }}
            content={(props) => {
              if (!props.active || !props.payload?.length) return null
              const item = props.payload[0]
              return (
                <div className="rounded-xl bg-ink px-3 py-2 text-xs text-white shadow-[0_10px_30px_rgba(28,25,23,0.25)]">
                  <p className="font-semibold">{String(item.name ?? '')}</p>
                  <p className="mt-0.5 text-white/70">
                    {String(item.value ?? '')} admissions
                  </p>
                </div>
              )
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
