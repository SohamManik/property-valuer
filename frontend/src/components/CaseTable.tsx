import { FileText, Pencil, Trash2 } from 'lucide-react'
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
import { formatDate, formatINR } from '@/lib/format'
import { CASE_STATUSES, type CaseListItem, type CaseStatus } from '@/lib/types'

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
  if (isLoading) {
    return (
      <div className="p-6 space-y-3">
        {Array.from({ length: 5 }).map((_, idx) => (
          <Skeleton key={idx} className="h-12 w-full" />
        ))}
      </div>
    )
  }

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead>Case No</TableHead>
          <TableHead>Client</TableHead>
          <TableHead>Locality</TableHead>
          <TableHead>Property Type</TableHead>
          <TableHead className="text-right">FMV</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Due Date</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {cases.map((item) => (
          <TableRow key={item.id}>
            <TableCell className="font-semibold text-sky-800 whitespace-nowrap">
              <Link to={`/cases/${item.id}/report`} className="hover:underline">
                {item.case_no}
              </Link>
            </TableCell>
            <TableCell>
              <div className="font-medium text-slate-900">{item.client_name}</div>
              <div className="text-xs text-slate-500">{item.client_type}</div>
            </TableCell>
            <TableCell>
              <div className="text-slate-800">{item.locality}</div>
              {item.city ? <div className="text-xs text-slate-500">{item.city}</div> : null}
            </TableCell>
            <TableCell className="whitespace-nowrap">{item.property_type}</TableCell>
            <TableCell className="text-right font-semibold tabular-nums text-slate-900 whitespace-nowrap">
              {formatINR(item.fmv)}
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
            <TableCell className="whitespace-nowrap text-slate-600">
              {formatDate(item.due_date)}
            </TableCell>
            <TableCell className="text-right">
              <div className="inline-flex items-center justify-end gap-1">
                <Button asChild variant="ghost" size="icon" title="View Report">
                  <Link to={`/cases/${item.id}/report`}>
                    <FileText className="h-4 w-4 text-sky-700" />
                  </Link>
                </Button>
                <Button asChild variant="ghost" size="icon" title="Edit Case">
                  <Link to={`/cases/${item.id}/edit`}>
                    <Pencil className="h-4 w-4 text-slate-600" />
                  </Link>
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  title="Delete Case"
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
  )
}
