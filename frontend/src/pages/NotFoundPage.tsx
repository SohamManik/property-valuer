import { ArrowLeft, FileQuestion } from 'lucide-react'
import { Link } from 'react-router-dom'

import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500 mb-4">
        <FileQuestion className="h-7 w-7" />
      </div>
      <h1 className="text-2xl font-bold text-slate-900">Page not found</h1>
      <p className="mt-1 text-sm text-slate-500 max-w-md">
        The page you requested does not exist or may have been moved.
      </p>
      <Button asChild className="mt-5">
        <Link to="/">
          <ArrowLeft className="h-4 w-4" />
          Back to Cases
        </Link>
      </Button>
    </div>
  )
}
