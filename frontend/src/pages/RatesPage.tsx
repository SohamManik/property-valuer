import { useQuery } from '@tanstack/react-query'
import { AlertCircle, Building, IndianRupee, MapPin, Search } from 'lucide-react'
import { useMemo, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { api } from '@/lib/api'
import { formatDate, formatINR } from '@/lib/format'
import { cn } from '@/lib/utils'

export function RatesPage() {
  const [search, setSearch] = useState('')
  const [selectedCity, setSelectedCity] = useState<string>('All')

  const ratesQuery = useQuery({
    queryKey: ['locality-rates'],
    queryFn: () => api.listLocalityRates(),
  })

  const allRows = ratesQuery.data ?? []

  const cities = useMemo(() => {
    const counts = new Map<string, number>()
    for (const row of allRows) {
      if (row.city) {
        counts.set(row.city, (counts.get(row.city) ?? 0) + 1)
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([city, count]) => ({ city, count }))
  }, [allRows])

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return allRows.filter((row) => {
      if (selectedCity !== 'All' && row.city !== selectedCity) return false
      if (!q) return true
      return (
        row.locality.toLowerCase().includes(q) || row.city.toLowerCase().includes(q)
      )
    })
  }, [allRows, selectedCity, search])

  const stats = useMemo(() => {
    const jaipurCount = allRows.filter((r) => r.city === 'Jaipur').length
    const kotaCount = allRows.filter((r) => r.city === 'Kota').length
    const peak = allRows.reduce<(typeof allRows)[number] | null>(
      (best, cur) => (!best || cur.avg_land_rate > best.avg_land_rate ? cur : best),
      null,
    )
    return { jaipurCount, kotaCount, peak }
  }, [allRows])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Locality Rate Directory
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Observed land and construction rate benchmarks (₹ / sq ft) across Rajasthan cities.
        </p>
      </div>

      {/* Compact Benchmark KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border-slate-200/90 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Indexed Localities
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
                {allRows.length}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Across {cities.length} Rajasthan cities
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <MapPin className="h-4 w-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/90 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Jaipur &amp; Kota Coverage
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
                {stats.jaipurCount} · {stats.kotaCount}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {stats.jaipurCount} Jaipur · {stats.kotaCount} Kota localities
              </p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 text-sky-800">
              <Building className="h-4 w-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/90 shadow-2xs">
          <CardContent className="p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Highest Land Benchmark
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">
                {stats.peak ? formatINR(stats.peak.avg_land_rate) : '—'}
              </p>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                {stats.peak ? `${stats.peak.locality}, ${stats.peak.city}` : 'No records yet'}
              </p>
            </div>
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
              <IndianRupee className="h-4 w-4" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200/90 shadow-2xs overflow-hidden">
        <CardHeader className="space-y-3 bg-white">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>Prevailing Market Rates (₹ / sq ft)</CardTitle>
              <CardDescription>
                Showing {filteredRows.length} of {allRows.length} indexed localities.
              </CardDescription>
            </div>

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search locality or city..."
                className="pl-9"
              />
            </div>
          </div>

          {cities.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => setSelectedCity('All')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                  selectedCity === 'All'
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70',
                )}
              >
                All Cities
                <span
                  className={cn(
                    'rounded-full px-1.5 text-[10px] font-semibold',
                    selectedCity === 'All' ? 'bg-white/20 text-white' : 'bg-white text-slate-600',
                  )}
                >
                  {allRows.length}
                </span>
              </button>
              {cities.map(({ city, count }) => {
                const active = selectedCity === city
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => setSelectedCity(city)}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                      active
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70',
                    )}
                  >
                    {city}
                    <span
                      className={cn(
                        'rounded-full px-1.5 text-[10px] font-semibold',
                        active ? 'bg-white/20 text-white' : 'bg-white text-slate-600',
                      )}
                    >
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>
          ) : null}
        </CardHeader>

        <CardContent className="p-0">
          {ratesQuery.isLoading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 8 }).map((_, idx) => (
                <Skeleton key={idx} className="h-11 w-full" />
              ))}
            </div>
          ) : ratesQuery.isError ? (
            <div className="flex flex-col items-center justify-center py-12 px-6 text-center">
              <AlertCircle className="h-9 w-9 text-red-500 mb-2" />
              <p className="text-sm font-medium text-slate-900">Unable to load locality rates</p>
              <p className="text-xs text-slate-500 mt-1">
                {ratesQuery.error instanceof Error ? ratesQuery.error.message : 'Server error'}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => ratesQuery.refetch()}
              >
                Retry
              </Button>
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="py-12 px-6 text-center text-sm text-slate-500">
              No locality benchmarks match your filter.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Locality</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead className="text-center">Cases</TableHead>
                  <TableHead className="text-right">Avg Land Rate</TableHead>
                  <TableHead className="text-right">Land Range (Min–Max)</TableHead>
                  <TableHead className="text-right">Avg Constr. Rate</TableHead>
                  <TableHead className="text-right">Composite Rate</TableHead>
                  <TableHead className="text-right">Last Updated</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRows.map((row) => (
                  <TableRow key={`${row.locality}-${row.city}`}>
                    <TableCell className="font-medium text-slate-900">{row.locality}</TableCell>
                    <TableCell className="text-slate-600">{row.city || '—'}</TableCell>
                    <TableCell className="text-center">
                      <span className="inline-flex items-center justify-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        {row.case_count}
                      </span>
                    </TableCell>
                    <TableCell className="text-right font-semibold tabular-nums text-slate-900 whitespace-nowrap">
                      {row.avg_land_rate > 0 ? `${formatINR(row.avg_land_rate)} / sq ft` : '—'}
                    </TableCell>
                    <TableCell className="text-right text-xs tabular-nums text-slate-600 whitespace-nowrap">
                      {row.min_land_rate > 0
                        ? row.min_land_rate === row.max_land_rate
                          ? formatINR(row.min_land_rate)
                          : `${formatINR(row.min_land_rate)} – ${formatINR(row.max_land_rate)}`
                        : '—'}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-slate-800 whitespace-nowrap">
                      {row.avg_construction_rate > 0
                        ? `${formatINR(row.avg_construction_rate)} / sq ft`
                        : '—'}
                    </TableCell>
                    <TableCell className="text-right tabular-nums text-sky-900 font-medium whitespace-nowrap">
                      {row.avg_rate_per_sqft > 0
                        ? `${formatINR(row.avg_rate_per_sqft)} / sq ft`
                        : '—'}
                    </TableCell>
                    <TableCell className="text-right text-xs text-slate-500 whitespace-nowrap">
                      {formatDate(row.latest_updated)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
