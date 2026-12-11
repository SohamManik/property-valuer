import { useState } from 'react'
import { AlertCircle, Database, FolderPlus, Plus, Search } from 'lucide-react'
import { Link } from 'react-router-dom'

import { CaseTable } from '@/components/CaseTable'
import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog'
import { SummaryStrip } from '@/components/SummaryStrip'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  useCases,
  useDeleteCase,
  useSeedDemoData,
  useUpdateCaseStatus,
} from '@/hooks/useCases'
import { useSummary } from '@/hooks/useSummary'
import { CASE_STATUSES, type CaseListItem, type CaseStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

const STATUS_TABS: Array<{ value: string; label: string }> = [
  { value: 'All', label: 'All' },
  ...CASE_STATUSES.map((s) => ({ value: s, label: s })),
]

export function CasesPage() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('All')
  const [deleteTarget, setDeleteTarget] = useState<CaseListItem | null>(null)

  const summaryQuery = useSummary()
  const casesQuery = useCases({ search, status: statusFilter })
  const updateStatusMutation = useUpdateCaseStatus()
  const deleteMutation = useDeleteCase()
  const seedMutation = useSeedDemoData()

  const cases = casesQuery.data ?? []
  const summary = summaryQuery.data
  const hasFilters = Boolean(search.trim()) || statusFilter !== 'All'

  const getTabCount = (value: string): number | null => {
    if (!summary) return null
    if (value === 'All') return summary.total_cases
    return summary.by_status[value] ?? 0
  }

  const handleStatusChange = (id: number, status: CaseStatus) => {
    updateStatusMutation.mutate({ id, status })
  }

  const handleConfirmDelete = (id: number) => {
    deleteMutation.mutate(id, {
      onSuccess: () => setDeleteTarget(null),
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Valuation Cases
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Track property inspections, compute valuations in ₹, and issue formal reports.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild className="bg-slate-900 hover:bg-sky-900 shadow-xs">
            <Link to="/cases/new">
              <Plus className="h-4 w-4" />
              New Case
            </Link>
          </Button>
        </div>
      </div>

      <SummaryStrip summary={summary} isLoading={summaryQuery.isLoading} />

      <Card className="border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 bg-white px-4 py-3.5 lg:flex-row lg:items-center lg:justify-between">
          {/* Clean Segmented Status Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_TABS.map((tab) => {
              const active = statusFilter === tab.value
              const count = getTabCount(tab.value)
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setStatusFilter(tab.value)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                    active
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'bg-slate-100/80 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900',
                  )}
                >
                  <span>{tab.label}</span>
                  {count !== null ? (
                    <span
                      className={cn(
                        'rounded-full px-1.5 py-0.2 text-[10px] font-semibold tabular-nums',
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-white text-slate-600',
                      )}
                    >
                      {count}
                    </span>
                  ) : null}
                </button>
              )
            })}
          </div>

          <div className="relative w-full lg:w-72 shrink-0">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search case no, client, or locality..."
              className="pl-9"
            />
          </div>
        </div>

        <CardContent className="p-0">
          {casesQuery.isError ? (
            <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
              <AlertCircle className="h-10 w-10 text-red-500 mb-3" />
              <h3 className="text-base font-semibold text-slate-900">
                Unable to load valuation cases
              </h3>
              <p className="text-sm text-slate-500 mt-1 max-w-md">
                {casesQuery.error instanceof Error
                  ? casesQuery.error.message
                  : 'Ensure the API service is running.'}
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-4"
                onClick={() => casesQuery.refetch()}
              >
                Retry
              </Button>
            </div>
          ) : !casesQuery.isLoading && cases.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500 mb-3">
                <FolderPlus className="h-6 w-6" />
              </div>
              {hasFilters ? (
                <>
                  <h3 className="text-base font-semibold text-slate-900">
                    No matching cases found
                  </h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Adjust your search criteria or status filter to view records.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    className="mt-4"
                    onClick={() => {
                      setSearch('')
                      setStatusFilter('All')
                    }}
                  >
                    Clear filters
                  </Button>
                </>
              ) : (
                <>
                  <h3 className="text-base font-semibold text-slate-900">
                    No valuation cases recorded
                  </h3>
                  <p className="text-sm text-slate-500 mt-1 max-w-md">
                    Create a new valuation case or initialize starter portfolio records to begin.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={seedMutation.isPending}
                      onClick={() => seedMutation.mutate(false)}
                    >
                      <Database className="h-4 w-4" />
                      {seedMutation.isPending ? 'Loading records...' : 'Load Starter Cases'}
                    </Button>
                    <Button asChild className="bg-slate-900 hover:bg-sky-900">
                      <Link to="/cases/new">
                        <Plus className="h-4 w-4" />
                        Create First Case
                      </Link>
                    </Button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <CaseTable
              cases={cases}
              isLoading={casesQuery.isLoading}
              onStatusChange={handleStatusChange}
              onDeleteRequest={setDeleteTarget}
            />
          )}
        </CardContent>
      </Card>

      <ConfirmDeleteDialog
        target={deleteTarget}
        isDeleting={deleteMutation.isPending}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
