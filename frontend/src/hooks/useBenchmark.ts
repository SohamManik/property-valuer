import { useEffect, useRef, useState } from 'react'

import { api } from '@/lib/api'
import type { LocalityBenchmarkResponse } from '@/lib/types'

export function useLocalityBenchmark(locality: string, delayMs = 350) {
  const [data, setData] = useState<LocalityBenchmarkResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const seqRef = useRef(0)

  const trimmed = locality.trim()

  useEffect(() => {
    if (trimmed.length < 2) {
      setData(null)
      setIsLoading(false)
      return
    }

    const requestId = ++seqRef.current
    setIsLoading(true)

    const timer = window.setTimeout(async () => {
      try {
        const res = await api.getLocalityBenchmark(trimmed)
        if (seqRef.current === requestId) {
          setData(res)
        }
      } catch {
        if (seqRef.current === requestId) {
          setData(null)
        }
      } finally {
        if (seqRef.current === requestId) {
          setIsLoading(false)
        }
      }
    }, delayMs)

    return () => {
      window.clearTimeout(timer)
    }
  }, [trimmed, delayMs])

  return { data, isLoading }
}
