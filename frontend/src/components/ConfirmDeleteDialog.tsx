import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import type { CaseListItem } from '@/lib/types'

interface ConfirmDeleteDialogProps {
  target: CaseListItem | null
  isDeleting: boolean
  onClose: () => void
  onConfirm: (id: number) => void
}

export function ConfirmDeleteDialog({
  target,
  isDeleting,
  onClose,
  onConfirm,
}: ConfirmDeleteDialogProps) {
  return (
    <Dialog open={Boolean(target)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete valuation case?</DialogTitle>
          <DialogDescription>
            This will permanently remove{' '}
            <span className="font-semibold text-slate-800">{target?.case_no}</span> (
            {target?.client_name}) along with its property and valuation records. This action cannot
            be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="mt-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={isDeleting}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={isDeleting || !target}
            onClick={() => target && onConfirm(target.id)}
          >
            {isDeleting ? 'Deleting...' : 'Delete Case'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
