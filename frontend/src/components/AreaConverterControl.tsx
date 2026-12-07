import { ArrowRightLeft } from 'lucide-react'
import { useState } from 'react'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatNumberIN } from '@/lib/format'

type SourceUnit = 'sq_yd' | 'sq_m'

const UNIT_FACTOR: Record<SourceUnit, { label: string; factor: number }> = {
  sq_yd: { label: 'Square Yards (sq yd / gaj)', factor: 9 },
  sq_m: { label: 'Square Metres (sq m)', factor: 10.7639 },
}

interface AreaConverterButtonProps {
  fieldLabel: string
  onApplySqFt: (sqFtValue: number) => void
}

export function AreaConverterButton({ fieldLabel, onApplySqFt }: AreaConverterButtonProps) {
  const [open, setOpen] = useState(false)
  const [unit, setUnit] = useState<SourceUnit>('sq_yd')
  const [rawValue, setRawValue] = useState('')

  const numeric = Number(rawValue)
  const isValid = rawValue.trim() !== '' && Number.isFinite(numeric) && numeric >= 0
  const convertedSqFt = isValid ? Math.round(numeric * UNIT_FACTOR[unit].factor * 100) / 100 : 0

  const handleApply = () => {
    if (!isValid) return
    onApplySqFt(convertedSqFt)
    setOpen(false)
    setRawValue('')
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1 text-[11px] font-medium text-sky-800 hover:text-sky-950 hover:underline cursor-pointer"
      >
        <ArrowRightLeft className="h-3 w-3" />
        Convert to sq ft
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Convert {fieldLabel} to sq ft</DialogTitle>
            <DialogDescription>
              Default system unit is <strong>sq ft</strong>. Convert measurements from sale deeds
              or site plans before applying.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-1">
            <div>
              <Label>Source Unit</Label>
              <Select value={unit} onValueChange={(val) => setUnit(val as SourceUnit)}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sq_yd">{UNIT_FACTOR.sq_yd.label}</SelectItem>
                  <SelectItem value="sq_m">{UNIT_FACTOR.sq_m.label}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="converter-input">
                Value in {unit === 'sq_yd' ? 'sq yd' : 'sq m'}
              </Label>
              <Input
                id="converter-input"
                type="number"
                step="any"
                min="0"
                placeholder={`Enter area in ${unit === 'sq_yd' ? 'sq yd' : 'sq m'}`}
                className="mt-1.5 tabular-nums"
                value={rawValue}
                onChange={(e) => setRawValue(e.target.value)}
              />
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5">
              <div className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                Converted Area (Default Unit)
              </div>
              <div className="mt-0.5 text-lg font-bold tabular-nums text-slate-900">
                {isValid ? `${formatNumberIN(convertedSqFt)} sq ft` : '— sq ft'}
              </div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Conversion factor: × {UNIT_FACTOR[unit].factor}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              type="button"
              className="bg-slate-900 hover:bg-sky-900"
              disabled={!isValid}
              onClick={handleApply}
            >
              Apply in sq ft
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
