import { useQuery } from '@tanstack/react-query'

import { api } from '@/lib/api'

export function useCase(id: string | undefined) {
  return useQuery({
    queryKey: ['case', id ?? ''],
    queryFn: () => api.getCase(id!),
    enabled: Boolean(id),
  })
}
