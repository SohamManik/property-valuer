import type {
  CalculateRequest,
  CalculateResponse,
  CaseListItem,
  CaseOut,
  CasePayload,
  CaseStatus,
  LocalityBenchmarkResponse,
  SummaryResponse,
} from './types'

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  })

  if (!res.ok) {
    let message = `Request failed (${res.status})`
    try {
      const body = (await res.json()) as { detail?: string | Array<{ msg?: string }> }
      if (typeof body.detail === 'string') {
        message = body.detail
      } else if (Array.isArray(body.detail) && body.detail[0]?.msg) {
        message = body.detail.map((d) => d.msg).filter(Boolean).join('; ')
      }
    } catch {
      // ignore non-JSON error body
    }
    throw new ApiError(message, res.status)
  }

  if (res.status === 204) {
    return undefined as T
  }

  return (await res.json()) as T
}

export const api = {
  listCases: (params?: { search?: string; status?: string }): Promise<CaseListItem[]> => {
    const query = new URLSearchParams()
    if (params?.search?.trim()) query.set('search', params.search.trim())
    if (params?.status && params.status !== 'All') query.set('status', params.status)
    const qs = query.toString()
    return request<CaseListItem[]>(`/api/cases${qs ? `?${qs}` : ''}`)
  },

  getCase: (id: number | string): Promise<CaseOut> => {
    return request<CaseOut>(`/api/cases/${id}`)
  },

  createCase: (payload: CasePayload): Promise<CaseOut> => {
    return request<CaseOut>('/api/cases', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  updateCase: (id: number | string, payload: CasePayload): Promise<CaseOut> => {
    return request<CaseOut>(`/api/cases/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  },

  updateCaseStatus: (id: number | string, status: CaseStatus): Promise<CaseOut> => {
    return request<CaseOut>(`/api/cases/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    })
  },

  deleteCase: (id: number | string): Promise<{ deleted: boolean; id: number }> => {
    return request<{ deleted: boolean; id: number }>(`/api/cases/${id}`, {
      method: 'DELETE',
    })
  },

  calculateValuation: (payload: CalculateRequest): Promise<CalculateResponse> => {
    return request<CalculateResponse>('/api/calculate', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  getSummary: (): Promise<SummaryResponse> => {
    return request<SummaryResponse>('/api/summary')
  },

  getLocalityBenchmark: (locality: string): Promise<LocalityBenchmarkResponse> => {
    const query = new URLSearchParams({ locality: locality.trim() })
    return request<LocalityBenchmarkResponse>(`/api/benchmarks?${query.toString()}`)
  },

  seedDemoData: (reset = false): Promise<{ seeded: number; message: string }> => {
    return request<{ seeded: number; message: string }>(
      `/api/seed${reset ? '?reset=true' : ''}`,
      { method: 'POST' },
    )
  },
}
