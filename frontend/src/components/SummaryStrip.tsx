import { Briefcase, Clock, IndianRupee, TrendingUp } from 'lucide-react'

import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatINR, formatShortINR } from '@/lib/format'
import type { SummaryResponse } from '@/lib/types'

interface SummaryStripProps {
  summary?: SummaryResponse
  isLoading: boolean
}

export function SummaryStrip({ summary, isLoading }: SummaryStripProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <Card key={idx}>
            <CardContent className="p-5">
              <Skeleton className="h-3.5 w-24 mb-3" />
              <Skeleton className="h-7 w-32 mb-2" />
              <Skeleton className="h-3 w-28" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  const cards = [
    {
      label: 'Total Cases',
      value: String(summary?.total_cases ?? 0),
      sub: `${summary?.by_status?.Final ?? 0} final · ${summary?.by_status?.Submitted ?? 0} submitted`,
      icon: Briefcase,
      iconBg: 'bg-slate-100 text-slate-700',
    },
    {
      label: 'Portfolio FMV',
      value: formatShortINR(summary?.total_fmv ?? 0),
      sub: formatINR(summary?.total_fmv ?? 0),
      icon: IndianRupee,
      iconBg: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: 'Mean Rate / sq ft',
      value: formatINR(summary?.avg_rate_per_sqft ?? 0),
      sub: 'Built-up composite average',
      icon: TrendingUp,
      iconBg: 'bg-sky-50 text-sky-800',
    },
    {
      label: 'Active Pipeline',
      value: String(summary?.pending_count ?? 0),
      sub: `${summary?.by_status?.['Inspection Pending'] ?? 0} inspection · ${summary?.by_status?.Draft ?? 0} draft`,
      icon: Clock,
      iconBg: 'bg-amber-50 text-amber-700',
    },
  ]

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((item) => {
        const Icon = item.icon
        return (
          <Card
            key={item.label}
            className="border-slate-200/90 bg-white shadow-2xs hover:border-slate-300 transition-colors"
          >
            <CardContent className="p-5 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {item.label}
                </p>
                <p className="mt-1.5 text-2xl font-bold tracking-tight tabular-nums text-slate-900 truncate">
                  {item.value}
                </p>
                <p className="mt-1 text-xs text-slate-500 truncate">{item.sub}</p>
              </div>
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.iconBg}`}
              >
                <Icon className="h-4 w-4" />
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
