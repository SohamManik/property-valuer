import { useState } from 'react'
import { AlertCircle, Database, FolderPlus, Plus, Search } from 'lucide-react'
import { Link } from 'react-router-dom'

import { CaseTable } from '@/components/CaseTable'
import { ConfirmDeleteDialog } from '@/components/ConfirmDeleteDialog'
import { StatusBreakdownCard } from '@/components/StatusBreakdownCard'
import { SummaryStrip } from '@/components/SummaryStrip'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  useCases,
  useDeleteCase,
  useSeedDemoData,
  useUpdateCaseStatus,
} from '@/hooks/useCases'
import { useSummary } from '@/hooks/useSummary'
import { CASE_STATUSES, type CaseListItem, type CaseStatus } from '@/lib/types'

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
  const hasFilters = Boolean(search.trim()) || statusFilter !== 'All'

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
            Manage property inspections, technical valuations, and client reports.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild className="bg-slate-900 hover:bg-sky-900">
            <Link to="/cases/new">
              <Plus className="h-4 w-4" />
              New Case
            </Link>
          </Button>
        </div>
      </div>

      <SummaryStrip summary={summaryQuery.data} isLoading={summaryQuery.isLoading} />

      <StatusBreakdownCard summary={summaryQuery.data} />

      <Card>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by case no, client, or locality..."
              className="pl-9"
            />
          </div>

          <div className="flex items-center gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Statuses</SelectItem>
                {CASE_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
                  : 'Ensure the API service is running on port 8000.'}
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
