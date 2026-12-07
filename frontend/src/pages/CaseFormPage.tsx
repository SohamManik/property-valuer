import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Check, FileText, Loader2, Save, TrendingUp } from 'lucide-react'
import { useEffect, useMemo, useRef } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { z } from 'zod'

import { AreaConverterButton } from '@/components/AreaConverterControl'
import { ValuationPreviewCard } from '@/components/ValuationPreviewCard'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DateInput } from '@/components/ui/date-input'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'
import { useLocalityBenchmark } from '@/hooks/useBenchmark'
import { useCalculate } from '@/hooks/useCalculate'
import { useCase } from '@/hooks/useCase'
import { useCreateCase, useUpdateCase } from '@/hooks/useCases'
import { formatINR } from '@/lib/format'
import {
  CASE_PURPOSES,
  CASE_STATUSES,
  CLIENT_TYPES,
  CONSTRUCTION_TYPES,
  ECONOMIC_LIFE_BY_CONSTRUCTION,
  PROPERTY_TYPES,
  type CasePayload,
  type ConstructionType,
  type PropertyType,
} from '@/lib/types'

const COMMON_DOCUMENTS = [
  'Registered Sale Deed',
  'Approved Building Plan',
  'Occupancy Certificate',
  'Municipal Tax Receipt',
  '7/12 Extract / Patta',
  'Encumbrance Certificate',
  'Society NOC',
]

const caseFormSchema = z.object({
  client_name: z.string().trim().min(1, 'Client name is required').max(200),
  client_type: z.enum(['Bank', 'Individual', 'Company', 'Other']),
  bank_branch: z.string().max(200),
  purpose: z.enum([
    'Loan',
    'Sale/Purchase',
    'Insurance',
    'Partition',
    'Legal',
    'Tax',
    'Other',
  ]),
  status: z.enum(['Inspection Pending', 'Draft', 'Final', 'Submitted']),
  assigned_to: z.string().max(150),
  inspection_date: z.string(),
  due_date: z.string(),
  documents_inspected: z.string(),
  remarks: z.string(),

  address: z.string().trim().min(1, 'Property address is required').max(500),
  locality: z.string().trim().min(1, 'Locality is required').max(150),
  city: z.string().max(100),
  property_type: z.enum([
    'Residential House',
    'Flat/Apartment',
    'Plot',
    'Commercial',
    'Industrial',
  ]),
  plot_area: z.number({ message: 'Plot area is required' }).gt(0, 'Plot area must be > 0'),
  built_up_area: z.number({ message: 'Built-up area is required' }).min(0, 'Cannot be negative'),
  floors: z.number({ message: 'Floors is required' }).int('Whole number').min(1, 'At least 1 floor'),
  age_years: z.number({ message: 'Building age is required' }).min(0, 'Cannot be negative'),
  construction_type: z.enum(['RCC Framed', 'Load Bearing', 'Semi-Pucca', 'Kachha']),
  specifications: z.string(),

  land_rate: z.number({ message: 'Land rate in ₹ is required' }).min(0, 'Cannot be negative'),
  construction_rate: z
    .number({ message: 'Construction rate in ₹ is required' })
    .min(0, 'Cannot be negative'),
  total_economic_life: z
    .number({ message: 'Economic life is required' })
    .int('Whole number')
    .gt(0, 'Must be > 0')
    .max(200, 'Max 200 years'),
  residual_pct: z.number({ message: 'Enter residual %' }).min(0).max(100),
  realisable_pct: z.number({ message: 'Enter realisable %' }).min(0).max(100),
  distress_pct: z.number({ message: 'Enter distress %' }).min(0).max(100),
})

type CaseFormValues = z.infer<typeof caseFormSchema>

const INITIAL_CREATE_VALUES: Partial<CaseFormValues> = {
  client_name: '',
  client_type: 'Bank',
  bank_branch: '',
  purpose: 'Loan',
  status: 'Draft',
  assigned_to: '',
  inspection_date: '',
  due_date: '',
  documents_inspected: '',
  remarks: '',

  address: '',
  locality: '',
  city: '',
  property_type: 'Residential House',
  floors: 1,
  construction_type: 'RCC Framed',
  specifications: '',

  total_economic_life: 60,
  residual_pct: 10,
  realisable_pct: 90,
  distress_pct: 80,
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return <p className="mt-1 text-xs text-red-600">{message}</p>
}

export function CaseFormPage() {
  const { id } = useParams<{ id: string }>()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const redirectModeRef = useRef<'list' | 'report'>('list')

  const caseQuery = useCase(id)
  const createMutation = useCreateCase()
  const updateMutation = useUpdateCase(id ?? '')

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<CaseFormValues>({
    resolver: zodResolver(caseFormSchema),
    defaultValues: INITIAL_CREATE_VALUES,
  })

  useEffect(() => {
    if (isEdit && caseQuery.data) {
      const c = caseQuery.data
      reset({
        client_name: c.client_name,
        client_type: c.client_type,
        bank_branch: c.bank_branch ?? '',
        purpose: c.purpose,
        status: c.status,
        assigned_to: c.assigned_to ?? '',
        inspection_date: c.inspection_date ?? '',
        due_date: c.due_date ?? '',
        documents_inspected: c.documents_inspected ?? '',
        remarks: c.remarks ?? '',

        address: c.property.address,
        locality: c.property.locality,
        city: c.property.city ?? '',
        property_type: c.property.property_type,
        plot_area: c.property.plot_area,
        built_up_area: c.property.built_up_area,
        floors: c.property.floors,
        age_years: c.property.age_years,
        construction_type: c.property.construction_type,
        specifications: c.property.specifications ?? '',

        land_rate: c.valuation.land_rate,
        construction_rate: c.valuation.construction_rate,
        total_economic_life: c.valuation.total_economic_life,
        residual_pct: c.valuation.residual_pct,
        realisable_pct: c.valuation.realisable_pct,
        distress_pct: c.valuation.distress_pct,
      })
    }
  }, [isEdit, caseQuery.data, reset])

  const watchedLocality = watch('locality') ?? ''
  const watchedDocuments = watch('documents_inspected') ?? ''
  const watchedPlotArea = watch('plot_area')
  const watchedBuiltUpArea = watch('built_up_area')
  const watchedAgeYears = watch('age_years')
  const watchedPropertyType = watch('property_type')
  const watchedLandRate = watch('land_rate')
  const watchedConstructionRate = watch('construction_rate')
  const watchedTotalEconomicLife = watch('total_economic_life')
  const watchedResidualPct = watch('residual_pct')
  const watchedRealisablePct = watch('realisable_pct')
  const watchedDistressPct = watch('distress_pct')

  const benchmark = useLocalityBenchmark(watchedLocality, 350)

  const calcRequest = useMemo(
    () => ({
      plot_area: Number(watchedPlotArea),
      built_up_area: Number(watchedBuiltUpArea),
      age_years: Number(watchedAgeYears),
      land_rate: Number(watchedLandRate),
      construction_rate: Number(watchedConstructionRate),
      total_economic_life: Number(watchedTotalEconomicLife),
      residual_pct: Number(watchedResidualPct),
      realisable_pct: Number(watchedRealisablePct),
      distress_pct: Number(watchedDistressPct),
    }),
    [
      watchedPlotArea,
      watchedBuiltUpArea,
      watchedAgeYears,
      watchedLandRate,
      watchedConstructionRate,
      watchedTotalEconomicLife,
      watchedResidualPct,
      watchedRealisablePct,
      watchedDistressPct,
    ],
  )

  const preview = useCalculate(calcRequest, 400)

  const selectedDocsList = useMemo(
    () =>
      watchedDocuments
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    [watchedDocuments],
  )

  const toggleDocumentChip = (docName: string) => {
    const exists = selectedDocsList.some((d) => d.toLowerCase() === docName.toLowerCase())
    const next = exists
      ? selectedDocsList.filter((d) => d.toLowerCase() !== docName.toLowerCase())
      : [...selectedDocsList, docName]
    setValue('documents_inspected', next.join(', '), { shouldDirty: true })
  }

  const toPayload = (values: CaseFormValues): CasePayload => ({
    client_name: values.client_name,
    client_type: values.client_type,
    bank_branch: values.bank_branch.trim() || null,
    purpose: values.purpose,
    status: values.status,
    assigned_to: values.assigned_to.trim(),
    inspection_date: values.inspection_date || null,
    due_date: values.due_date || null,
    documents_inspected: values.documents_inspected.trim() || null,
    remarks: values.remarks.trim() || null,
    property: {
      address: values.address,
      locality: values.locality,
      city: values.city.trim(),
      property_type: values.property_type,
      plot_area: values.plot_area,
      built_up_area: values.built_up_area,
      floors: values.floors,
      age_years: values.age_years,
      construction_type: values.construction_type,
      specifications: values.specifications.trim() || null,
    },
    valuation_inputs: {
      land_rate: values.land_rate,
      construction_rate: values.construction_rate,
      total_economic_life: values.total_economic_life,
      residual_pct: values.residual_pct,
      realisable_pct: values.realisable_pct,
      distress_pct: values.distress_pct,
    },
  })

  const onSubmit = (values: CaseFormValues) => {
    const payload = toPayload(values)
    const mode = redirectModeRef.current

    if (isEdit) {
      updateMutation.mutate(payload, {
        onSuccess: (saved) => {
          navigate(mode === 'report' ? `/cases/${saved.id}/report` : '/')
        },
      })
    } else {
      createMutation.mutate(payload, {
        onSuccess: (saved) => {
          navigate(mode === 'report' ? `/cases/${saved.id}/report` : '/')
        },
      })
    }
  }

  const isSaving = createMutation.isPending || updateMutation.isPending

  if (isEdit && caseQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (isEdit && caseQuery.isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-white p-8 text-center">
        <h2 className="text-lg font-semibold text-slate-900">Unable to load case</h2>
        <p className="mt-1 text-sm text-slate-500">
          {caseQuery.error instanceof Error ? caseQuery.error.message : 'Case not found.'}
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link to="/">Back to Cases</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Cases
          </Link>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {isEdit ? `Edit Case ${caseQuery.data?.case_no ?? ''}` : 'New Valuation Case'}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Enter case details, property measurements (default unit: sq ft), and rates in Rupees
            (₹).
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7 xl:col-span-8">
          {/* 1) Case Details */}
          <Card>
            <CardHeader>
              <CardTitle>1. Case Details</CardTitle>
              <CardDescription>
                Client information, valuation purpose, documents inspected, and schedule.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="client_name">Client / Institution Name *</Label>
                <Input
                  id="client_name"
                  placeholder="Enter client or bank name"
                  className="mt-1.5"
                  {...register('client_name')}
                />
                <FieldError message={errors.client_name?.message} />
              </div>

              <div>
                <Label>Client Type *</Label>
                <Controller
                  control={control}
                  name="client_type"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="mt-1.5">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CLIENT_TYPES.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError message={errors.client_type?.message} />
              </div>

              <div>
                <Label htmlFor="bank_branch">Bank / Branch (Optional)</Label>
                <Input
                  id="bank_branch"
                  placeholder="Branch name (if applicable)"
                  className="mt-1.5"
                  {...register('bank_branch')}
                />
                <FieldError message={errors.bank_branch?.message} />
              </div>

              <div>
                <Label>Purpose *</Label>
                <Controller
                  control={control}
                  name="purpose"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="mt-1.5">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CASE_PURPOSES.map((p) => (
                          <SelectItem key={p} value={p}>
                            {p}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError message={errors.purpose?.message} />
              </div>

              <div>
                <Label>Status *</Label>
                <Controller
                  control={control}
                  name="status"
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="mt-1.5">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CASE_STATUSES.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError message={errors.status?.message} />
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="assigned_to">Assigned Valuer</Label>
                <Input
                  id="assigned_to"
                  placeholder="Valuer name"
                  className="mt-1.5"
                  {...register('assigned_to')}
                />
                <FieldError message={errors.assigned_to?.message} />
              </div>

              <div>
                <Label htmlFor="inspection_date">Inspection Date</Label>
                <Controller
                  control={control}
                  name="inspection_date"
                  render={({ field }) => (
                    <DateInput
                      id="inspection_date"
                      value={field.value ?? ''}
                      onChange={field.onChange}
                      className="mt-1.5"
                    />
                  )}
                />
              </div>

              <div>
                <Label htmlFor="due_date">Due Date</Label>
                <Controller
                  control={control}
                  name="due_date"
                  render={({ field }) => (
                    <DateInput
                      id="due_date"
                      value={field.value ?? ''}
                      onChange={field.onChange}
                      className="mt-1.5"
                    />
                  )}
                />
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="documents_inspected">Documents Inspected (Optional)</Label>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {COMMON_DOCUMENTS.map((doc) => {
                    const active = selectedDocsList.some(
                      (d) => d.toLowerCase() === doc.toLowerCase(),
                    )
                    return (
                      <button
                        key={doc}
                        type="button"
                        onClick={() => toggleDocumentChip(doc)}
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-sky-700 bg-sky-50 text-sky-900'
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {active ? <Check className="h-3 w-3 text-sky-700" /> : null}
                        {doc}
                      </button>
                    )
                  })}
                </div>
                <Input
                  id="documents_inspected"
                  placeholder="Select above or enter comma-separated documents reviewed"
                  className="mt-2"
                  {...register('documents_inspected')}
                />
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="remarks">Valuer Remarks</Label>
                <Textarea
                  id="remarks"
                  placeholder="Observations on title documents, site condition, or marketability..."
                  className="mt-1.5"
                  {...register('remarks')}
                />
              </div>
            </CardContent>
          </Card>

          {/* 2) Property Details */}
          <Card>
            <CardHeader>
              <CardTitle>2. Property Details</CardTitle>
              <CardDescription>
                Location, dimensions (default unit: sq ft), age, and construction classification.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <Label htmlFor="address">Property Address *</Label>
                <Input
                  id="address"
                  placeholder="House / Plot no., street, and landmark"
                  className="mt-1.5"
                  {...register('address')}
                />
                <FieldError message={errors.address?.message} />
              </div>

              <div>
                <Label htmlFor="locality">Locality *</Label>
                <Input
                  id="locality"
                  placeholder="Colony, sector, or area"
                  className="mt-1.5"
                  {...register('locality')}
                />
                <FieldError message={errors.locality?.message} />
              </div>

              <div>
                <Label htmlFor="city">City</Label>
                <Input
                  id="city"
                  placeholder="City"
                  className="mt-1.5"
                  {...register('city')}
                />
                <FieldError message={errors.city?.message} />
              </div>

              <div>
                <Label>Property Type *</Label>
                <Controller
                  control={control}
                  name="property_type"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={(val) => {
                        const pt = val as PropertyType
                        field.onChange(pt)
                        if (pt === 'Plot') {
                          if (!Number.isFinite(getValues('built_up_area'))) {
                            setValue('built_up_area', 0)
                          }
                          if (!Number.isFinite(getValues('age_years'))) {
                            setValue('age_years', 0)
                          }
                          if (!Number.isFinite(getValues('construction_rate'))) {
                            setValue('construction_rate', 0)
                          }
                        }
                      }}
                    >
                      <SelectTrigger className="mt-1.5">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {PROPERTY_TYPES.map((pt) => (
                          <SelectItem key={pt} value={pt}>
                            {pt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError message={errors.property_type?.message} />
              </div>

              <div>
                <Label>Construction Type *</Label>
                <Controller
                  control={control}
                  name="construction_type"
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={(val) => {
                        const ct = val as ConstructionType
                        field.onChange(ct)
                        setValue('total_economic_life', ECONOMIC_LIFE_BY_CONSTRUCTION[ct], {
                          shouldValidate: true,
                        })
                      }}
                    >
                      <SelectTrigger className="mt-1.5">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CONSTRUCTION_TYPES.map((ct) => (
                          <SelectItem key={ct} value={ct}>
                            {ct} ({ECONOMIC_LIFE_BY_CONSTRUCTION[ct]} yrs)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                <FieldError message={errors.construction_type?.message} />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="plot_area">Plot Area (sq ft) *</Label>
                  <AreaConverterButton
                    fieldLabel="Plot Area"
                    onApplySqFt={(val) =>
                      setValue('plot_area', val, { shouldValidate: true, shouldDirty: true })
                    }
                  />
                </div>
                <div className="relative mt-1.5">
                  <Input
                    id="plot_area"
                    type="number"
                    step="any"
                    placeholder="Enter plot area"
                    className="pr-14 tabular-nums"
                    {...register('plot_area', { valueAsNumber: true })}
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                    sq ft
                  </span>
                </div>
                <FieldError message={errors.plot_area?.message} />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <Label htmlFor="built_up_area">Built-Up Area (sq ft) *</Label>
                  <AreaConverterButton
                    fieldLabel="Built-Up Area"
                    onApplySqFt={(val) =>
                      setValue('built_up_area', val, { shouldValidate: true, shouldDirty: true })
                    }
                  />
                </div>
                <div className="relative mt-1.5">
                  <Input
                    id="built_up_area"
                    type="number"
                    step="any"
                    placeholder="Enter built-up area"
                    className="pr-14 tabular-nums"
                    {...register('built_up_area', { valueAsNumber: true })}
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                    sq ft
                  </span>
                </div>
                <FieldError message={errors.built_up_area?.message} />
              </div>

              <div>
                <Label htmlFor="floors">Number of Floors *</Label>
                <Input
                  id="floors"
                  type="number"
                  step="1"
                  className="mt-1.5 tabular-nums"
                  {...register('floors', { valueAsNumber: true })}
                />
                <FieldError message={errors.floors?.message} />
              </div>

              <div>
                <Label htmlFor="age_years">Building Age *</Label>
                <div className="relative mt-1.5">
                  <Input
                    id="age_years"
                    type="number"
                    step="any"
                    placeholder="Enter age (0 if new)"
                    className="pr-10 tabular-nums"
                    {...register('age_years', { valueAsNumber: true })}
                  />
                  <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                    yrs
                  </span>
                </div>
                <FieldError message={errors.age_years?.message} />
              </div>

              <div className="sm:col-span-2">
                <Label htmlFor="specifications">Specifications (Optional)</Label>
                <Textarea
                  id="specifications"
                  placeholder="Flooring, joinery, finishing, amenities..."
                  className="mt-1.5"
                  {...register('specifications')}
                />
              </div>
            </CardContent>
          </Card>

          {/* 3) Valuation Inputs */}
          <Card>
            <CardHeader>
              <CardTitle>3. Valuation Inputs (Rupees)</CardTitle>
              <CardDescription>
                Prevailing Rupee rates per sq ft and depreciation parameters. Economic life
                auto-fills from construction type and can be overridden.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {benchmark.data && benchmark.data.match_count > 0 ? (
                <div className="flex flex-col gap-2.5 rounded-lg border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-2.5">
                    <TrendingUp className="h-4 w-4 text-sky-800 mt-0.5 shrink-0" />
                    <div className="text-xs text-slate-700">
                      <div className="font-semibold text-sky-950">
                        Locality Benchmark — &ldquo;{benchmark.data.locality}&rdquo; (
                        {benchmark.data.match_count}{' '}
                        {benchmark.data.match_count === 1 ? 'record' : 'records'})
                      </div>
                      <div className="mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 text-slate-600">
                        {benchmark.data.avg_land_rate > 0 ? (
                          <span>
                            Avg Land Rate:{' '}
                            <strong className="text-slate-900">
                              {formatINR(benchmark.data.avg_land_rate)} / sq ft
                            </strong>
                          </span>
                        ) : null}
                        {benchmark.data.avg_construction_rate > 0 ? (
                          <span>
                            Avg Construction Rate:{' '}
                            <strong className="text-slate-900">
                              {formatINR(benchmark.data.avg_construction_rate)} / sq ft
                            </strong>
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {benchmark.data.avg_land_rate > 0 ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs bg-white"
                        onClick={() =>
                          setValue('land_rate', benchmark.data!.avg_land_rate, {
                            shouldValidate: true,
                            shouldDirty: true,
                          })
                        }
                      >
                        Use Land Rate
                      </Button>
                    ) : null}
                    {benchmark.data.avg_construction_rate > 0 ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs bg-white"
                        onClick={() =>
                          setValue('construction_rate', benchmark.data!.avg_construction_rate, {
                            shouldValidate: true,
                            shouldDirty: true,
                          })
                        }
                      >
                        Use Constr. Rate
                      </Button>
                    ) : null}
                  </div>
                </div>
              ) : null}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <Label htmlFor="land_rate">Land Rate (₹ / sq ft) *</Label>
                  <div className="relative mt-1.5">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">
                      ₹
                    </span>
                    <Input
                      id="land_rate"
                      type="number"
                      step="any"
                      placeholder="Rate in ₹"
                      className="pl-7 tabular-nums"
                      {...register('land_rate', { valueAsNumber: true })}
                    />
                  </div>
                  <FieldError message={errors.land_rate?.message} />
                </div>

                <div>
                  <Label htmlFor="construction_rate">Construction Rate (₹ / sq ft) *</Label>
                  <div className="relative mt-1.5">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-500">
                      ₹
                    </span>
                    <Input
                      id="construction_rate"
                      type="number"
                      step="any"
                      placeholder="Rate in ₹"
                      className="pl-7 tabular-nums"
                      {...register('construction_rate', { valueAsNumber: true })}
                    />
                  </div>
                  <FieldError message={errors.construction_rate?.message} />
                </div>

                <div>
                  <Label htmlFor="total_economic_life">Total Economic Life *</Label>
                  <div className="relative mt-1.5">
                    <Input
                      id="total_economic_life"
                      type="number"
                      step="1"
                      className="pr-10 tabular-nums"
                      {...register('total_economic_life', { valueAsNumber: true })}
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                      yrs
                    </span>
                  </div>
                  <FieldError message={errors.total_economic_life?.message} />
                </div>

                <div>
                  <Label htmlFor="residual_pct">Residual Value (%)</Label>
                  <div className="relative mt-1.5">
                    <Input
                      id="residual_pct"
                      type="number"
                      step="any"
                      className="pr-8 tabular-nums"
                      {...register('residual_pct', { valueAsNumber: true })}
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                      %
                    </span>
                  </div>
                  <FieldError message={errors.residual_pct?.message} />
                </div>

                <div>
                  <Label htmlFor="realisable_pct">Realisable Value (% of FMV)</Label>
                  <div className="relative mt-1.5">
                    <Input
                      id="realisable_pct"
                      type="number"
                      step="any"
                      className="pr-8 tabular-nums"
                      {...register('realisable_pct', { valueAsNumber: true })}
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                      %
                    </span>
                  </div>
                  <FieldError message={errors.realisable_pct?.message} />
                </div>

                <div>
                  <Label htmlFor="distress_pct">Distress Value (% of FMV)</Label>
                  <div className="relative mt-1.5">
                    <Input
                      id="distress_pct"
                      type="number"
                      step="any"
                      className="pr-8 tabular-nums"
                      {...register('distress_pct', { valueAsNumber: true })}
                    />
                    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
                      %
                    </span>
                  </div>
                  <FieldError message={errors.distress_pct?.message} />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-end gap-3 pb-4">
            <Button type="button" variant="outline" asChild disabled={isSaving}>
              <Link to="/">Cancel</Link>
            </Button>
            <Button
              type="submit"
              variant="outline"
              disabled={isSaving}
              onClick={() => {
                redirectModeRef.current = 'list'
              }}
            >
              {isSaving && redirectModeRef.current === 'list' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save
            </Button>
            <Button
              type="submit"
              className="bg-slate-900 hover:bg-sky-900"
              disabled={isSaving}
              onClick={() => {
                redirectModeRef.current = 'report'
              }}
            >
              {isSaving && redirectModeRef.current === 'report' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <FileText className="h-4 w-4" />
              )}
              Save and View Report
            </Button>
          </div>
        </div>

        {/* Sticky Preview Column */}
        <div className="lg:col-span-5 xl:col-span-4">
          <ValuationPreviewCard
            result={preview.data}
            isCalculating={preview.isCalculating}
            error={preview.error}
            propertyType={watchedPropertyType}
            plotArea={Number.isFinite(Number(watchedPlotArea)) ? Number(watchedPlotArea) : 0}
            builtUpArea={
              Number.isFinite(Number(watchedBuiltUpArea)) ? Number(watchedBuiltUpArea) : 0
            }
          />
        </div>
      </form>
    </div>
  )
}
