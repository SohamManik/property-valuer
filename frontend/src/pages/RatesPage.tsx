import { useQuery } from '@tanstack/react-query'
import { AlertCircle, MapPin, Search } from 'lucide-react'
import { useState } from 'react'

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

export function RatesPage() {
  const [search, setSearch] = useState('')

  const ratesQuery = useQuery({
    queryKey: ['locality-rates', search],
    queryFn: () => api.listLocalityRates(search),
  })

  const rows = ratesQuery.data ?? []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Locality Rate Directory
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Observed land and construction rate benchmarks (₹ / sq ft) aggregated from firm
          valuation records.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-sky-800" />
              Prevailing Market Rates by Locality
            </CardTitle>
            <CardDescription>
              {rows.length} {rows.length === 1 ? 'locality' : 'localities'} indexed across
              stored valuation cases.
            </CardDescription>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by locality or city..."
              className="pl-9"
            />
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {ratesQuery.isLoading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 6 }).map((_, idx) => (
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
          ) : rows.length === 0 ? (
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
                {rows.map((row) => (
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
