import { Badge } from '@/components/ui/badge'
import type { CaseStatus } from '@/lib/types'

const STATUS_VARIANT: Record<CaseStatus, 'amber' | 'blue' | 'green' | 'purple'> = {
  'Inspection Pending': 'amber',
  Draft: 'blue',
  Final: 'green',
  Submitted: 'purple',
}

export function StatusBadge({ status }: { status: CaseStatus }) {
  return <Badge variant={STATUS_VARIANT[status] ?? 'outline'}>{status}</Badge>
}
