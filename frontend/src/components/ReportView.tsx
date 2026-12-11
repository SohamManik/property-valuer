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
    <article className="mx-auto max-w-4xl rounded-xl border border-slate-300 bg-white p-5 sm:p-8 shadow-xs border-t-4 border-t-slate-900 print-container">
      {/* Firm Letterhead */}
      <header className="border-b-2 border-slate-900 pb-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-sky-900">
              Immovable Property Valuation Report
            </p>
            <h1 className="mt-1 font-serif text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 leading-tight">
              Anirudh Const. and Consultants
            </h1>
            <p className="mt-1 text-xs text-slate-600">
              Registered Valuers, Civil Engineers &amp; Technical Advisors
            </p>
          </div>

          <table className="border border-slate-300 text-xs border-collapse shrink-0">
            <tbody>
              <tr className="border-b border-slate-200">
                <td className="bg-slate-50 px-2.5 py-1 font-semibold text-slate-700">Ref No.</td>
                <td className="px-2.5 py-1 font-mono font-bold text-slate-900">{data.case_no}</td>
              </tr>
              <tr className="border-b border-slate-200">
                <td className="bg-slate-50 px-2.5 py-1 font-semibold text-slate-700">
                  Report Date
                </td>
                <td className="px-2.5 py-1 text-slate-800">{formatDate(val.calculated_at)}</td>
              </tr>
              <tr>
                <td className="bg-slate-50 px-2.5 py-1 font-semibold text-slate-700">Status</td>
                <td className="px-2.5 py-1 font-medium text-slate-800">{data.status}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </header>

      {/* Section 1: Case & Client Details */}
      <section className="mt-5 print-avoid-break">
        <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 bg-slate-100 border border-slate-300 border-b-0 px-3 py-1.5">
          1. Case &amp; Client Particulars
        </h2>
        <table className="w-full text-xs border border-slate-300 border-collapse">
          <tbody>
            <tr className="border-b border-slate-200">
              <td className="w-1/4 bg-slate-50/70 px-3 py-1.5 font-semibold text-slate-600">
                Client / Institution
              </td>
              <td className="w-1/4 px-3 py-1.5 font-medium text-slate-900">{data.client_name}</td>
              <td className="w-1/4 bg-slate-50/70 px-3 py-1.5 font-semibold text-slate-600">
                Client Category
              </td>
              <td className="w-1/4 px-3 py-1.5 text-slate-900">{data.client_type}</td>
            </tr>
            <tr className="border-b border-slate-200">
              <td className="bg-slate-50/70 px-3 py-1.5 font-semibold text-slate-600">
                Bank / Branch
              </td>
              <td className="px-3 py-1.5 text-slate-900">{data.bank_branch || '—'}</td>
              <td className="bg-slate-50/70 px-3 py-1.5 font-semibold text-slate-600">
                Purpose of Valuation
              </td>
              <td className="px-3 py-1.5 font-medium text-slate-900">{data.purpose}</td>
            </tr>
            <tr className="border-b border-slate-200">
              <td className="bg-slate-50/70 px-3 py-1.5 font-semibold text-slate-600">
                Inspecting Valuer
              </td>
              <td className="px-3 py-1.5 text-slate-900">{data.assigned_to || '—'}</td>
              <td className="bg-slate-50/70 px-3 py-1.5 font-semibold text-slate-600">
                Inspection / Due Date
              </td>
              <td className="px-3 py-1.5 text-slate-900">
                {formatDate(data.inspection_date)} / {formatDate(data.due_date)}
              </td>
            </tr>
            <tr>
              <td className="bg-slate-50/70 px-3 py-1.5 font-semibold text-slate-600 align-top">
                Documents Inspected
              </td>
              <td colSpan={3} className="px-3 py-1.5 text-slate-800">
                {documentItems.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {documentItems.map((doc) => (
                      <span
                        key={doc}
                        className="inline-block rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-800"
                      >
                        {doc}
                      </span>
                    ))}
                  </div>
                ) : (
                  'As furnished by client at site'
                )}
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* Section 2: Property Description */}
      <section className="mt-4 print-avoid-break">
        <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 bg-slate-100 border border-slate-300 border-b-0 px-3 py-1.5">
          2. Property Description &amp; Technical Specifications
        </h2>
        <table className="w-full text-xs border border-slate-300 border-collapse">
          <tbody>
            <tr className="border-b border-slate-200">
              <td className="w-1/4 bg-slate-50/70 px-3 py-1.5 font-semibold text-slate-600">
                Property Address
              </td>
              <td colSpan={3} className="px-3 py-1.5 font-medium text-slate-900">
                {prop.address}, {prop.locality}
                {prop.city ? `, ${prop.city}` : ''}
              </td>
            </tr>
            <tr className="border-b border-slate-200">
              <td className="w-1/4 bg-slate-50/70 px-3 py-1.5 font-semibold text-slate-600">
                Property Type
              </td>
              <td className="w-1/4 px-3 py-1.5 text-slate-900">{prop.property_type}</td>
              <td className="w-1/4 bg-slate-50/70 px-3 py-1.5 font-semibold text-slate-600">
                Construction Type
              </td>
              <td className="w-1/4 px-3 py-1.5 text-slate-900">{prop.construction_type}</td>
            </tr>
            <tr className="border-b border-slate-200">
              <td className="bg-slate-50/70 px-3 py-1.5 font-semibold text-slate-600">
                Plot Area
              </td>
              <td className="px-3 py-1.5 font-medium tabular-nums text-slate-900">
                {formatNumberIN(prop.plot_area)} sq ft
              </td>
              <td className="bg-slate-50/70 px-3 py-1.5 font-semibold text-slate-600">
                Built-up Area
              </td>
              <td className="px-3 py-1.5 font-medium tabular-nums text-slate-900">
                {formatNumberIN(prop.built_up_area)} sq ft
              </td>
            </tr>
            <tr className="border-b border-slate-200">
              <td className="bg-slate-50/70 px-3 py-1.5 font-semibold text-slate-600">
                Floors / Building Age
              </td>
              <td className="px-3 py-1.5 text-slate-900">
                {prop.floors} {prop.floors === 1 ? 'Floor' : 'Floors'} · {prop.age_years} yrs
              </td>
              <td className="bg-slate-50/70 px-3 py-1.5 font-semibold text-slate-600">
                Economic Life / Residual
              </td>
              <td className="px-3 py-1.5 text-slate-900">
                {val.total_economic_life} yrs · {val.residual_pct}%
              </td>
            </tr>
            {prop.specifications ? (
              <tr>
                <td className="bg-slate-50/70 px-3 py-1.5 font-semibold text-slate-600 align-top">
                  Specifications
                </td>
                <td colSpan={3} className="px-3 py-1.5 text-slate-800">
                  {prop.specifications}
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </section>

      {/* Section 3: Valuation Schedule */}
      <section className="mt-4 print-avoid-break">
        <div className="flex items-center justify-between bg-slate-100 border border-slate-300 border-b-0 px-3 py-1.5">
          <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900">
            3. Valuation Computation (Land + Depreciated Replacement Cost, in ₹)
          </h2>
          <span className="text-[10px] font-medium text-slate-600">
            Method: Straight-Line Depreciation
          </span>
        </div>
        <table className="w-full text-xs border border-slate-300 border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-300 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-600">
              <th className="py-2 px-3 w-10">Step</th>
              <th className="py-2 px-3">Component</th>
              <th className="py-2 px-3">Formula / Basis</th>
              <th className="py-2 px-3 text-right">Computed Value (₹)</th>
            </tr>
          </thead>
          <tbody>
            {steps.map((row) => (
              <tr
                key={row.step}
                className={
                  row.highlight
                    ? 'border-b border-slate-300 bg-sky-50/80 font-semibold text-slate-900'
                    : 'border-b border-slate-200 last:border-b-0 text-slate-700'
                }
              >
                <td className="py-1.5 px-3 text-slate-500">{row.step}</td>
                <td className="py-1.5 px-3 text-slate-900">{row.item}</td>
                <td className="py-1.5 px-3 text-[11px] text-slate-600">{row.formula}</td>
                <td className="py-1.5 px-3 text-right tabular-nums text-slate-900">
                  {row.amount}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Land vs Building Share % Composition Bar */}
        <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50/60 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-slate-700 mb-1.5">
            <span>Asset Value Composition (Land vs. Depreciated Building)</span>
            <span className="tabular-nums text-slate-600">
              Land {landSharePct.toFixed(1)}% · Building {buildingSharePct.toFixed(1)}%
            </span>
          </div>
          <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="bg-slate-900 h-full"
              style={{ width: `${landSharePct}%` }}
              title={`Land Share: ${landSharePct.toFixed(1)}%`}
            />
            {buildingSharePct > 0 ? (
              <div
                className="bg-sky-700 h-full"
                style={{ width: `${buildingSharePct}%` }}
                title={`Building Share: ${buildingSharePct.toFixed(1)}%`}
              />
            ) : null}
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-4 text-[11px] text-slate-600">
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

      {/* Section 4: Valuation Summary Certificate */}
      <section className="mt-4 print-avoid-break">
        <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1 mb-2.5">
          4. Valuation Summary Certificate
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-lg border-2 border-slate-900 bg-slate-50/70 p-3.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-700">
              Fair Market Value (FMV)
            </div>
            <div className="mt-1 text-lg font-bold tabular-nums text-slate-900">
              {formatINR(val.fmv)}
            </div>
            <div className="mt-1 text-[10px] leading-snug text-slate-600">
              {amountInWords(val.fmv)}
            </div>
          </div>

          <div className="rounded-lg border border-slate-300 bg-white p-3.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
              Realisable Value ({val.realisable_pct}%)
            </div>
            <div className="mt-1 text-lg font-bold tabular-nums text-slate-900">
              {formatINR(val.realisable_value)}
            </div>
            <div className="mt-1 text-[10px] leading-snug text-slate-600">
              {amountInWords(val.realisable_value)}
            </div>
          </div>

          <div className="rounded-lg border border-slate-300 bg-white p-3.5">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-600">
              Distress Value ({val.distress_pct}%)
            </div>
            <div className="mt-1 text-lg font-bold tabular-nums text-slate-900">
              {formatINR(val.distress_value)}
            </div>
            <div className="mt-1 text-[10px] leading-snug text-slate-600">
              {amountInWords(val.distress_value)}
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Remarks */}
      <section className="mt-4 print-avoid-break">
        <h2 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 border-b border-slate-300 pb-1 mb-1.5">
          5. Valuer Observations &amp; Remarks
        </h2>
        <p className="text-xs text-slate-700 leading-relaxed rounded border border-slate-200 bg-slate-50/40 px-3 py-2">
          {data.remarks ||
            'Property inspected visually; marketability and physical condition assessed for the stated valuation purpose.'}
        </p>
      </section>

      {/* Declaration, Seal & Signature Block */}
      <section className="mt-4 pt-3.5 border-t border-slate-300 print-avoid-break">
        <p className="text-[10px] text-slate-600 leading-relaxed mb-3">
          <strong className="text-slate-800">Declaration:</strong> The undersigned certifies that
          the subject property was physically inspected and the values reported above represent our
          unbiased technical estimate as on the date of valuation.
        </p>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="text-xs text-slate-600 space-y-0.5">
            <div>
              <span className="font-semibold text-slate-800">Inspecting Valuer:</span>{' '}
              {data.assigned_to || 'Authorised Valuer'}
            </div>
            <div>
              <span className="font-semibold text-slate-800">Date of Issue:</span>{' '}
              {formatDate(val.calculated_at)}
            </div>
            <div>
              <span className="font-semibold text-slate-800">Place:</span>{' '}
              {prop.city || 'Rajasthan'}
            </div>
          </div>

          <div className="flex items-end gap-5">
            <div className="hidden sm:flex h-14 w-28 items-center justify-center rounded border border-dashed border-slate-300 text-[10px] uppercase tracking-wider text-slate-400">
              Firm Seal
            </div>
            <div className="text-left sm:text-right">
              <div className="h-10 w-48 sm:ml-auto border-b border-slate-500" />
              <div className="mt-1 text-xs font-bold text-slate-900">
                Authorised Valuer&apos;s Signature
              </div>
              <div className="text-[11px] text-slate-600">Anirudh Const. and Consultants</div>
            </div>
          </div>
        </div>
      </section>

      {/* Disclaimer Footer */}
      <footer className="mt-4 border-t border-slate-200 pt-2 text-[10px] leading-relaxed text-slate-500">
        Disclaimer: This valuation report has been prepared solely for the stated purpose of{' '}
        {data.purpose.toLowerCase()} based on visual site inspection and client-furnished
        particulars. Legal title verification, statutory clearances, and hidden structural defects
        are outside the scope of this technical assessment.
      </footer>
    </article>
  )
}
