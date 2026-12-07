import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { api } from '@/lib/api'
import type { CasePayload, CaseStatus } from '@/lib/types'

export function useCases(filters?: { search?: string; status?: string }) {
  return useQuery({
    queryKey: ['cases', filters?.search ?? '', filters?.status ?? 'All'],
    queryFn: () => api.listCases(filters),
  })
}

export function useCreateCase() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CasePayload) => api.createCase(payload),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ['cases'] })
      queryClient.invalidateQueries({ queryKey: ['summary'] })
      toast.success(`Case ${created.case_no} created`)
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to create case')
    },
  })
}

export function useUpdateCase(id: number | string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: CasePayload) => api.updateCase(id, payload),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['cases'] })
      queryClient.invalidateQueries({ queryKey: ['case', String(id)] })
      queryClient.invalidateQueries({ queryKey: ['summary'] })
      toast.success(`Case ${updated.case_no} updated`)
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to update case')
    },
  })
}

export function useUpdateCaseStatus() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: CaseStatus }) =>
      api.updateCaseStatus(id, status),
    onSuccess: (updated) => {
      queryClient.invalidateQueries({ queryKey: ['cases'] })
      queryClient.invalidateQueries({ queryKey: ['case', String(updated.id)] })
      queryClient.invalidateQueries({ queryKey: ['summary'] })
      toast.success(`${updated.case_no} marked as ${updated.status}`)
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to update status')
    },
  })
}

export function useDeleteCase() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => api.deleteCase(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cases'] })
      queryClient.invalidateQueries({ queryKey: ['summary'] })
      toast.success('Case deleted')
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to delete case')
    },
  })
}

export function useSeedDemoData() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (reset: boolean = false) => api.seedDemoData(reset),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['cases'] })
      queryClient.invalidateQueries({ queryKey: ['summary'] })
      if (res.seeded > 0) {
        toast.success(`Loaded ${res.seeded} demo valuation cases`)
      } else {
        toast.info(res.message)
      }
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Failed to load demo data')
    },
  })
}
