import { ChevronLeft, ChevronRight, FileText, Pencil, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { StatusBadge } from '@/components/StatusBadge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { formatDate, formatINR, formatNumberIN } from '@/lib/format'
import { CASE_STATUSES, type CaseListItem, type CaseStatus } from '@/lib/types'

const PAGE_SIZE = 10

interface CaseTableProps {
  cases: CaseListItem[]
  isLoading: boolean
  onStatusChange: (id: number, status: CaseStatus) => void
  onDeleteRequest: (item: CaseListItem) => void
}

export function CaseTable({
  cases,
  isLoading,
  onStatusChange,
  onDeleteRequest,
}: CaseTableProps) {
  const [page, setPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(cases.length / PAGE_SIZE))

  useEffect(() => {
    setPage(1)
  }, [cases.length])

  const safePage = Math.min(page, totalPages)
  const startIdx = (safePage - 1) * PAGE_SIZE
  const visibleCases = cases.slice(startIdx, startIdx + PAGE_SIZE)

  if (isLoading) {
    return (
      <div className="p-6 space-y-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <Skeleton key={idx} className="h-12 w-full" />
        ))}
      </div>
    )
  }

  return (
    <div>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead>Case No</TableHead>
            <TableHead>Client</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Property</TableHead>
            <TableHead className="text-right">FMV (₹)</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Due Date</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {visibleCases.map((item) => (
            <TableRow key={item.id}>
              <TableCell className="whitespace-nowrap">
                <Link
                  to={`/cases/${item.id}/report`}
                  className="font-mono text-xs font-semibold text-sky-900 bg-sky-50 px-2 py-1 rounded-md border border-sky-200/70 hover:bg-sky-100 transition-colors"
                >
                  {item.case_no}
                </Link>
              </TableCell>
              <TableCell>
                <div className="font-medium text-slate-900">{item.client_name}</div>
                <div className="text-xs text-slate-500">
                  {item.client_type}
                  {item.assigned_to ? ` · ${item.assigned_to}` : ''}
                </div>
              </TableCell>
              <TableCell>
                <div className="text-slate-800">{item.locality}</div>
                {item.city ? <div className="text-xs text-slate-500">{item.city}</div> : null}
              </TableCell>
              <TableCell className="whitespace-nowrap">
                <div className="text-slate-800">{item.property_type}</div>
                <div className="text-xs text-slate-500">
                  {item.built_up_area > 0
                    ? `${formatNumberIN(item.built_up_area)} sq ft BUA`
                    : `${formatNumberIN(item.plot_area)} sq ft Plot`}
                </div>
              </TableCell>
              <TableCell className="text-right whitespace-nowrap">
                <div className="font-semibold tabular-nums text-slate-900">
                  {formatINR(item.fmv)}
                </div>
                <div className="text-xs tabular-nums text-slate-500">
                  {item.rate_per_sqft > 0
                    ? `${formatINR(item.rate_per_sqft)} / sq ft`
                    : `${formatINR(item.plot_area > 0 ? item.fmv / item.plot_area : 0)} / sq ft plot`}
                </div>
              </TableCell>
              <TableCell>
                <Select
                  value={item.status}
                  onValueChange={(value) => onStatusChange(item.id, value as CaseStatus)}
                >
                  <SelectTrigger className="h-auto w-auto border-0 bg-transparent p-0 shadow-none focus:ring-0 gap-1.5">
                    <SelectValue>
                      <StatusBadge status={item.status} />
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {CASE_STATUSES.map((statusOption) => (
                      <SelectItem key={statusOption} value={statusOption}>
                        <StatusBadge status={statusOption} />
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </TableCell>
              <TableCell className="whitespace-nowrap text-xs text-slate-600">
                {formatDate(item.due_date)}
              </TableCell>
              <TableCell className="text-right">
                <div className="inline-flex items-center justify-end gap-1">
                  <Button asChild variant="ghost" size="icon" title="View Report">
                    <Link
                      to={`/cases/${item.id}/report`}
                      aria-label={`View report for ${item.case_no}`}
                    >
                      <FileText className="h-4 w-4 text-sky-800" />
                    </Link>
                  </Button>
                  <Button asChild variant="ghost" size="icon" title="Edit Case">
                    <Link to={`/cases/${item.id}/edit`} aria-label={`Edit ${item.case_no}`}>
                      <Pencil className="h-4 w-4 text-slate-600" />
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    title="Delete Case"
                    aria-label={`Delete ${item.case_no}`}
                    onClick={() => onDeleteRequest(item)}
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {cases.length > PAGE_SIZE ? (
        <div className="flex flex-col gap-2 border-t border-slate-100 px-4 py-3 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <div>
            Showing <span className="font-semibold text-slate-900">{startIdx + 1}</span>–
            <span className="font-semibold text-slate-900">
              {Math.min(startIdx + PAGE_SIZE, cases.length)}
            </span>{' '}
            of <span className="font-semibold text-slate-900">{cases.length}</span> cases
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 px-2.5 text-xs"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </Button>
            <span className="font-medium text-slate-700">
              Page {safePage} of {totalPages}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-7 px-2.5 text-xs"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  )
}
