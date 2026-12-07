import { amountInWords, formatDate, formatINR, formatNumberIN } from '@/lib/format'
import type { CaseOut } from '@/lib/types'

interface ReportViewProps {
  data: CaseOut
}

export function ReportView({ data }: ReportViewProps) {
  const { property: prop, valuation: val } = data
  const plotRatePerSqft = prop.plot_area > 0 ? val.fmv / prop.plot_area : 0
  const landSharePct = val.fmv > 0 ? Math.round((val.land_value / val.fmv) * 1000) / 10 : 100
  const buildingSharePct = val.fmv > 0 ? Math.round((100 - landSharePct) * 10) / 10 : 0

  const documentItems = (data.documents_inspected ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  const steps = [
    {
      step: '1',
      item: 'Land Value',
      formula: `${formatNumberIN(prop.plot_area)} sq ft × ${formatINR(val.land_rate)} / sq ft`,
      amount: formatINR(val.land_value, 2),
    },
    {
      step: '2',
      item: 'Replacement Cost (New)',
      formula: `${formatNumberIN(prop.built_up_area)} sq ft × ${formatINR(val.construction_rate)} / sq ft`,
      amount: formatINR(val.replacement_cost, 2),
    },
    {
      step: '3',
      item: 'Depreciation (Straight-Line, Capped)',
      formula: `min(${prop.age_years} / ${val.total_economic_life}, 1) × (1 − ${val.residual_pct}%) × 100`,
      amount: `${val.depreciation_pct.toFixed(2)}%`,
    },
    {
      step: '4',
      item: 'Depreciated Building Value',
      formula: `${formatINR(val.replacement_cost, 2)} × (1 − ${val.depreciation_pct.toFixed(2)}%)`,
      amount: formatINR(val.building_value, 2),
    },
    {
      step: '5',
      item: 'Fair Market Value (FMV)',
      formula: 'Land Value + Depreciated Building Value',
      amount: formatINR(val.fmv, 2),
      highlight: true,
    },
    {
      step: '6',
      item: `Realisable Value (${val.realisable_pct}%)`,
      formula: `FMV × ${val.realisable_pct}%`,
      amount: formatINR(val.realisable_value, 2),
    },
    {
      step: '7',
      item: `Distress / Forced Sale Value (${val.distress_pct}%)`,
      formula: `FMV × ${val.distress_pct}%`,
      amount: formatINR(val.distress_value, 2),
    },
    {
      step: '8',
      item:
        prop.property_type === 'Plot' || prop.built_up_area === 0
          ? 'Composite Rate (per sq ft of Plot Area)'
          : 'Composite Rate (per sq ft of Built-up Area)',
      formula:
        prop.property_type === 'Plot' || prop.built_up_area === 0
          ? 'FMV ÷ Plot Area'
          : 'FMV ÷ Built-up Area',
      amount:
        prop.property_type === 'Plot' || prop.built_up_area === 0
          ? `${formatINR(plotRatePerSqft, 2)} / sq ft`
          : `${formatINR(val.rate_per_sqft, 2)} / sq ft`,
    },
  ]

  return (
    <article className="mx-auto max-w-4xl rounded-xl border border-slate-200 bg-white p-6 sm:p-10 shadow-xs print-container">
      {/* Firm Letterhead */}
      <header className="border-b-2 border-slate-900 pb-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-900">
              Property Valuation Report
            </p>
            <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Anirudh Const. and Consultants
            </h1>
            <p className="mt-1 text-xs text-slate-500">
              Civil Engineers, Technical Advisors &amp; Approved Property Valuers
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-left sm:text-right text-xs text-slate-600 space-y-0.5">
            <div>
              <span className="font-semibold text-slate-800">Ref / Case No:</span>{' '}
              <span className="font-mono font-semibold text-slate-900">{data.case_no}</span>
            </div>
            <div>
              <span className="font-semibold text-slate-800">Report Date:</span>{' '}
              {formatDate(val.calculated_at)}
            </div>
            <div>
              <span className="font-semibold text-slate-800">Status:</span> {data.status}
            </div>
          </div>
        </div>
      </header>

      {/* Section 1: Case & Client Details */}
      <section className="mt-6 print-avoid-break">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1.5 mb-3">
          1. Case &amp; Client Details
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2.5 text-sm">
          <div>
            <div className="text-[11px] uppercase tracking-wide text-slate-500">Client Name</div>
            <div className="font-medium text-slate-900">{data.client_name}</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wide text-slate-500">Client Type</div>
            <div className="font-medium text-slate-900">{data.client_type}</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wide text-slate-500">Bank / Branch</div>
            <div className="font-medium text-slate-900">{data.bank_branch || '—'}</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wide text-slate-500">Purpose</div>
            <div className="font-medium text-slate-900">{data.purpose}</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wide text-slate-500">Assigned Valuer</div>
            <div className="font-medium text-slate-900">{data.assigned_to || '—'}</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wide text-slate-500">
              Inspection / Due Date
            </div>
            <div className="font-medium text-slate-900">
              {formatDate(data.inspection_date)} / {formatDate(data.due_date)}
            </div>
          </div>
          <div className="col-span-2 sm:col-span-3 pt-1">
            <div className="text-[11px] uppercase tracking-wide text-slate-500">
              Documents Inspected
            </div>
            {documentItems.length > 0 ? (
              <div className="mt-1 flex flex-wrap gap-1.5">
                {documentItems.map((doc) => (
                  <span
                    key={doc}
                    className="inline-block rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-800"
                  >
                    {doc}
                  </span>
                ))}
              </div>
            ) : (
              <div className="text-sm text-slate-600">As furnished by client at site</div>
            )}
          </div>
        </div>
      </section>

      {/* Section 2: Property Details */}
      <section className="mt-6 print-avoid-break">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1.5 mb-3">
          2. Property Description &amp; Technical Details
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-2.5 text-sm">
          <div className="col-span-2 sm:col-span-4">
            <div className="text-[11px] uppercase tracking-wide text-slate-500">
              Property Address
            </div>
            <div className="font-medium text-slate-900">
              {prop.address}, {prop.locality}
              {prop.city ? `, ${prop.city}` : ''}
            </div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wide text-slate-500">Property Type</div>
            <div className="font-medium text-slate-900">{prop.property_type}</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wide text-slate-500">
              Construction Type
            </div>
            <div className="font-medium text-slate-900">{prop.construction_type}</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wide text-slate-500">Plot Area</div>
            <div className="font-medium text-slate-900">{formatNumberIN(prop.plot_area)} sq ft</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wide text-slate-500">Built-up Area</div>
            <div className="font-medium text-slate-900">
              {formatNumberIN(prop.built_up_area)} sq ft
            </div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wide text-slate-500">Floors</div>
            <div className="font-medium text-slate-900">{prop.floors}</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wide text-slate-500">Building Age</div>
            <div className="font-medium text-slate-900">{prop.age_years} years</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wide text-slate-500">Economic Life</div>
            <div className="font-medium text-slate-900">{val.total_economic_life} years</div>
          </div>
          <div>
            <div className="text-[11px] uppercase tracking-wide text-slate-500">Residual Floor</div>
            <div className="font-medium text-slate-900">{val.residual_pct}%</div>
          </div>
          {prop.specifications ? (
            <div className="col-span-2 sm:col-span-4">
              <div className="text-[11px] uppercase tracking-wide text-slate-500">
                Specifications
              </div>
              <div className="text-slate-800">{prop.specifications}</div>
            </div>
          ) : null}
        </div>
      </section>

      {/* Section 3: Valuation Calculation Table */}
      <section className="mt-6 print-avoid-break">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1.5 mb-3">
          3. Valuation Schedule (Land + Depreciated Replacement Cost, in ₹)
        </h2>
        <div className="overflow-hidden rounded-lg border border-slate-200">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                <th className="py-2.5 px-3 w-12">Step</th>
                <th className="py-2.5 px-3">Component</th>
                <th className="py-2.5 px-3">Formula / Basis</th>
                <th className="py-2.5 px-3 text-right">Computed Value (₹)</th>
              </tr>
            </thead>
            <tbody>
              {steps.map((row) => (
                <tr
                  key={row.step}
                  className={
                    row.highlight
                      ? 'border-b border-slate-200 bg-sky-50/80 font-semibold text-slate-900'
                      : 'border-b border-slate-100 last:border-b-0 text-slate-700'
                  }
                >
                  <td className="py-2 px-3 text-slate-500">{row.step}</td>
                  <td className="py-2 px-3 text-slate-900">{row.item}</td>
                  <td className="py-2 px-3 text-xs text-slate-600">{row.formula}</td>
                  <td className="py-2 px-3 text-right tabular-nums text-slate-900">{row.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Land vs Building Share % Composition Bar */}
        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50/50 p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-slate-700 mb-2">
            <span>Asset Value Composition (Land vs. Depreciated Building)</span>
            <span className="tabular-nums text-slate-600">
              Land {landSharePct.toFixed(1)}% · Building {buildingSharePct.toFixed(1)}%
            </span>
          </div>
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="bg-slate-900 h-full transition-all"
              style={{ width: `${landSharePct}%` }}
              title={`Land Share: ${landSharePct.toFixed(1)}%`}
            />
            {buildingSharePct > 0 ? (
              <div
                className="bg-sky-700 h-full transition-all"
                style={{ width: `${buildingSharePct}%` }}
                title={`Building Share: ${buildingSharePct.toFixed(1)}%`}
              />
            ) : null}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-4 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-slate-900" />
              Land Value: <strong className="text-slate-800">{formatINR(val.land_value)}</strong> (
              {landSharePct.toFixed(1)}%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-sky-700" />
              Building Value:{' '}
              <strong className="text-slate-800">{formatINR(val.building_value)}</strong> (
              {buildingSharePct.toFixed(1)}%)
            </span>
          </div>
        </div>
      </section>

      {/* Section 4: Valuation Summary Box */}
      <section className="mt-6 print-avoid-break">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1.5 mb-3">
          4. Valuation Summary Certificate
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-lg border-2 border-slate-900 bg-slate-50/70 p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-700">
              Fair Market Value
            </div>
            <div className="mt-1 text-xl font-bold tabular-nums text-slate-900">
              {formatINR(val.fmv)}
            </div>
            <div className="mt-1 text-[11px] leading-snug text-slate-600">
              {amountInWords(val.fmv)}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">
              Realisable Value ({val.realisable_pct}%)
            </div>
            <div className="mt-1 text-xl font-bold tabular-nums text-slate-900">
              {formatINR(val.realisable_value)}
            </div>
            <div className="mt-1 text-[11px] leading-snug text-slate-600">
              {amountInWords(val.realisable_value)}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">
              Distress Value ({val.distress_pct}%)
            </div>
            <div className="mt-1 text-xl font-bold tabular-nums text-slate-900">
              {formatINR(val.distress_value)}
            </div>
            <div className="mt-1 text-[11px] leading-snug text-slate-600">
              {amountInWords(val.distress_value)}
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Remarks */}
      <section className="mt-6 print-avoid-break">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1.5 mb-2">
          5. Valuer Remarks
        </h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          {data.remarks ||
            'Property inspected visually; marketability and physical condition assessed for the stated valuation purpose.'}
        </p>
      </section>

      {/* Signature Block */}
      <section className="mt-10 pt-6 border-t border-slate-200 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between print-avoid-break">
        <div className="text-xs text-slate-500 space-y-1">
          <div>
            <span className="font-semibold text-slate-700">Prepared by:</span>{' '}
            {data.assigned_to || 'Authorised Valuer'}
          </div>
          <div>
            <span className="font-semibold text-slate-700">Date:</span>{' '}
            {formatDate(val.calculated_at)}
          </div>
        </div>

        <div className="text-left sm:text-right">
          <div className="h-12 w-48 sm:ml-auto border-b border-slate-400" />
          <div className="mt-1.5 text-sm font-semibold text-slate-900">
            Valuer&apos;s Signature
          </div>
          <div className="text-xs text-slate-500">Anirudh Const. and Consultants</div>
        </div>
      </section>

      {/* Disclaimer Footer */}
      <footer className="mt-8 border-t border-slate-200 pt-3 text-[11px] leading-relaxed text-slate-500">
        Disclaimer: This valuation report has been prepared solely for the stated purpose of{' '}
        {data.purpose.toLowerCase()} based on visual site inspection and client-furnished
        particulars. Legal title verification, statutory clearances, and hidden structural defects
        are outside the scope of this technical assessment.
      </footer>
    </article>
  )
}
