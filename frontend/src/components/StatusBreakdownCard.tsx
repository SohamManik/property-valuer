import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { SummaryResponse } from '@/lib/types'

const STATUS_META = [
  { key: 'Inspection Pending', label: 'Inspection Pending', color: '#d97706' },
  { key: 'Draft', label: 'Draft', color: '#0284c7' },
  { key: 'Final', label: 'Final', color: '#059669' },
  { key: 'Submitted', label: 'Submitted', color: '#7c3aed' },
]

export function StatusBreakdownCard({ summary }: { summary?: SummaryResponse }) {
  if (!summary || summary.total_cases === 0) return null

  const chartData = STATUS_META.map((item) => ({
    name: item.label,
    count: summary.by_status[item.key] ?? 0,
    color: item.color,
  }))

  return (
    <Card className="no-print">
      <CardHeader className="py-3 px-5 flex flex-row items-center justify-between">
        <CardTitle className="text-sm">Cases by Workflow Status</CardTitle>
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
          {chartData.map((d) => (
            <span key={d.name} className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: d.color }}
              />
              {d.name}: <strong className="text-slate-700">{d.count}</strong>
            </span>
          ))}
        </div>
      </CardHeader>
      <CardContent className="px-5 py-3">
        <div className="h-32 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 6, right: 12, left: -18, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: '#f1f5f9' }}
                contentStyle={{
                  borderRadius: '8px',
                  border: '1px solid #e2e8f0',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={48}>
                {chartData.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}
