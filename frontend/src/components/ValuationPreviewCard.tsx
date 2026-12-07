import { Calculator, Loader2 } from 'lucide-react'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { amountInWords, formatINR, formatNumberIN } from '@/lib/format'
import type { CalculateResponse, PropertyType } from '@/lib/types'

interface ValuationPreviewCardProps {
  result: CalculateResponse | null
  isCalculating: boolean
  error: string | null
  propertyType: PropertyType
  plotArea: number
  builtUpArea: number
}

export function ValuationPreviewCard({
  result,
  isCalculating,
  error,
  propertyType,
  plotArea,
  builtUpArea,
}: ValuationPreviewCardProps) {
  return (
    <Card className="border-slate-200 shadow-sm lg:sticky lg:top-6 overflow-hidden">
      <CardHeader className="bg-slate-50/90 border-b border-slate-200/80">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-sky-800" />
            <CardTitle>Valuation Summary</CardTitle>
          </div>
          {isCalculating ? (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-800">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Calculating
            </span>
          ) : (
            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Rupees (₹)
            </span>
          )}
        </div>
        <CardDescription>
          Computed automatically from property measurements and Rupee rates.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-5 space-y-4">
        {error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        ) : null}

        {!result ? (
          <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center text-xs leading-relaxed text-slate-500">
            Enter property areas, age, and land/construction rates in ₹ to compute the live
            valuation breakdown.
          </div>
        ) : (
          <>
            <div className="rounded-xl bg-slate-900 p-4 text-white shadow-xs">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                Fair Market Value (FMV)
              </div>
              <div className="mt-1 text-2xl font-bold tracking-tight tabular-nums">
                {formatINR(result.fmv)}
              </div>
              <div className="mt-1.5 text-[11px] leading-relaxed text-slate-300">
                {amountInWords(result.fmv)}
              </div>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-600">
                  Land Value ({formatNumberIN(plotArea)} sq ft)
                </span>
                <span className="font-semibold tabular-nums text-slate-900">
                  {formatINR(result.land_value)}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-600">
                  Replacement Cost ({formatNumberIN(builtUpArea)} sq ft)
                </span>
                <span className="font-medium tabular-nums text-slate-800">
                  {formatINR(result.replacement_cost)}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-600">Depreciation Applied</span>
                <span className="font-medium tabular-nums text-amber-700">
                  {result.depreciation_pct.toFixed(2)}%
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-600">Depreciated Building Value</span>
                <span className="font-semibold tabular-nums text-slate-900">
                  {formatINR(result.building_value)}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-600">Realisable Value</span>
                <span className="font-semibold tabular-nums text-emerald-700">
                  {formatINR(result.realisable_value)}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <span className="text-slate-600">Distress Value</span>
                <span className="font-semibold tabular-nums text-slate-800">
                  {formatINR(result.distress_value)}
                </span>
              </div>

              <div className="flex items-center justify-between pt-0.5">
                <span className="text-slate-600">
                  {propertyType === 'Plot' || builtUpArea === 0
                    ? 'Composite Rate (Plot Area)'
                    : 'Composite Rate (Built-up)'}
                </span>
                <span className="font-semibold tabular-nums text-sky-900">
                  {propertyType === 'Plot' || builtUpArea === 0
                    ? `${formatINR(result.plot_rate_per_sqft)} / sq ft`
                    : `${formatINR(result.rate_per_sqft)} / sq ft`}
                </span>
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
