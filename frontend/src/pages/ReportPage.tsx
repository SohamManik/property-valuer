import { ArrowLeft, Pencil, Printer } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'

import { ReportView } from '@/components/ReportView'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useCase } from '@/hooks/useCase'

export function ReportPage() {
  const { id } = useParams<{ id: string }>()
  const caseQuery = useCase(id)

  if (caseQuery.isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-[680px] w-full" />
      </div>
    )
  }

  if (caseQuery.isError || !caseQuery.data) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-red-200 bg-white p-8 text-center">
        <h2 className="text-lg font-semibold text-slate-900">Report not available</h2>
        <p className="mt-1 text-sm text-slate-500">
          {caseQuery.error instanceof Error
            ? caseQuery.error.message
            : 'The requested valuation case could not be found.'}
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link to="/">Back to Cases</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Toolbar hidden when printing */}
      <div className="no-print mx-auto max-w-4xl flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="outline" size="sm">
          <Link to="/">
            <ArrowLeft className="h-4 w-4" />
            Back to Cases
          </Link>
        </Button>

        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to={`/cases/${caseQuery.data.id}/edit`}>
              <Pencil className="h-4 w-4" />
              Edit Case
            </Link>
          </Button>
          <Button type="button" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print / Save as PDF
          </Button>
        </div>
      </div>

      <ReportView data={caseQuery.data} />
    </div>
  )
}
