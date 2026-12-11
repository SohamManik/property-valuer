export type ClientType = 'Bank' | 'Individual' | 'Company' | 'Other'

export type CasePurpose =
  | 'Loan'
  | 'Sale/Purchase'
  | 'Insurance'
  | 'Partition'
  | 'Legal'
  | 'Tax'
  | 'Other'

export type CaseStatus = 'Inspection Pending' | 'Draft' | 'Final' | 'Submitted'

export type PropertyType =
  | 'Residential House'
  | 'Flat/Apartment'
  | 'Plot'
  | 'Commercial'
  | 'Industrial'

export type ConstructionType =
  | 'RCC Framed'
  | 'Load Bearing'
  | 'Semi-Pucca'
  | 'Kachha'

export const CLIENT_TYPES: ClientType[] = ['Bank', 'Individual', 'Company', 'Other']

export const CASE_PURPOSES: CasePurpose[] = [
  'Loan',
  'Sale/Purchase',
  'Insurance',
  'Partition',
  'Legal',
  'Tax',
  'Other',
]

export const CASE_STATUSES: CaseStatus[] = [
  'Inspection Pending',
  'Draft',
  'Final',
  'Submitted',
]

export const PROPERTY_TYPES: PropertyType[] = [
  'Residential House',
  'Flat/Apartment',
  'Plot',
  'Commercial',
  'Industrial',
]

export const CONSTRUCTION_TYPES: ConstructionType[] = [
  'RCC Framed',
  'Load Bearing',
  'Semi-Pucca',
  'Kachha',
]

export const ECONOMIC_LIFE_BY_CONSTRUCTION: Record<ConstructionType, number> = {
  'RCC Framed': 60,
  'Load Bearing': 50,
  'Semi-Pucca': 30,
  Kachha: 15,
}

export interface PropertyOut {
  id: number
  case_id: number
  address: string
  locality: string
  city: string
  property_type: PropertyType
  plot_area: number
  built_up_area: number
  floors: number
  age_years: number
  construction_type: ConstructionType
  specifications: string | null
}

export interface ValuationInputs {
  land_rate: number
  construction_rate: number
  total_economic_life: number
  residual_pct: number
  realisable_pct: number
  distress_pct: number
}

export interface ValuationOut extends ValuationInputs {
  id: number
  case_id: number
  depreciation_pct: number
  land_value: number
  replacement_cost: number
  building_value: number
  fmv: number
  realisable_value: number
  distress_value: number
  rate_per_sqft: number
  calculated_at: string
}

export interface CaseOut {
  id: number
  case_no: string
  client_name: string
  client_type: ClientType
  bank_branch: string | null
  purpose: CasePurpose
  status: CaseStatus
  assigned_to: string
  inspection_date: string | null
  due_date: string | null
  documents_inspected: string | null
  remarks: string | null
  created_at: string
  updated_at: string
  property: PropertyOut
  valuation: ValuationOut
}

export interface CaseListItem {
  id: number
  case_no: string
  client_name: string
  client_type: ClientType
  status: CaseStatus
  assigned_to: string
  due_date: string | null
  created_at: string
  locality: string
  city: string
  property_type: PropertyType
  plot_area: number
  built_up_area: number
  fmv: number
  rate_per_sqft: number
}

export interface CasePayload {
  client_name: string
  client_type: ClientType
  bank_branch: string | null
  purpose: CasePurpose
  status: CaseStatus
  assigned_to: string
  inspection_date: string | null
  due_date: string | null
  documents_inspected: string | null
  remarks: string | null
  property: {
    address: string
    locality: string
    city: string
    property_type: PropertyType
    plot_area: number
    built_up_area: number
    floors: number
    age_years: number
    construction_type: ConstructionType
    specifications: string | null
  }
  valuation_inputs: ValuationInputs
}

export interface CalculateRequest extends ValuationInputs {
  plot_area: number
  built_up_area: number
  age_years: number
}

export interface CalculateResponse {
  land_value: number
  replacement_cost: number
  depreciation_pct: number
  building_value: number
  fmv: number
  realisable_value: number
  distress_value: number
  rate_per_sqft: number
  plot_rate_per_sqft: number
}

export interface SummaryResponse {
  total_cases: number
  total_fmv: number
  avg_rate_per_sqft: number
  pending_count: number
  by_status: Record<string, number>
}

export interface LocalityBenchmarkResponse {
  locality: string
  match_count: number
  avg_land_rate: number
  min_land_rate: number
  max_land_rate: number
  avg_construction_rate: number
  avg_rate_per_sqft: number
}

export interface LocalityRateItem {
  locality: string
  city: string
  case_count: number
  avg_land_rate: number
  min_land_rate: number
  max_land_rate: number
  avg_construction_rate: number
  avg_rate_per_sqft: number
  latest_updated: string
}

export interface UserOut {
  id: number
  username: string
  email: string
  full_name: string
  is_active: boolean
  created_at: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
  user: UserOut
}
