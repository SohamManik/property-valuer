import { useEffect, useRef, useState } from 'react'

import { api } from '@/lib/api'
import type { CalculateRequest, CalculateResponse } from '@/lib/types'

function isValidInput(input: CalculateRequest | null): input is CalculateRequest {
  if (!input) return false
  return (
    Number.isFinite(input.plot_area) &&
    input.plot_area > 0 &&
    Number.isFinite(input.built_up_area) &&
    input.built_up_area >= 0 &&
    Number.isFinite(input.age_years) &&
    input.age_years >= 0 &&
    Number.isFinite(input.land_rate) &&
    input.land_rate >= 0 &&
    Number.isFinite(input.construction_rate) &&
    input.construction_rate >= 0 &&
    Number.isFinite(input.total_economic_life) &&
    input.total_economic_life > 0 &&
    Number.isFinite(input.residual_pct) &&
    input.residual_pct >= 0 &&
    input.residual_pct <= 100 &&
    Number.isFinite(input.realisable_pct) &&
    input.realisable_pct >= 0 &&
    input.realisable_pct <= 100 &&
    Number.isFinite(input.distress_pct) &&
    input.distress_pct >= 0 &&
    input.distress_pct <= 100
  )
}

export function useCalculate(input: CalculateRequest | null, delayMs = 400) {
  const [data, setData] = useState<CalculateResponse | null>(null)
  const [isCalculating, setIsCalculating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const seqRef = useRef(0)

  const serialized = input ? JSON.stringify(input) : ''

  useEffect(() => {
    if (!isValidInput(input)) {
      setData(null)
      setError(null)
      setIsCalculating(false)
      return
    }

    const requestId = ++seqRef.current
    setIsCalculating(true)
    setError(null)

    const timer = window.setTimeout(async () => {
      try {
        const result = await api.calculateValuation(input)
        if (seqRef.current === requestId) {
          setData(result)
          setError(null)
        }
      } catch (err) {
        if (seqRef.current === requestId) {
          setError(err instanceof Error ? err.message : 'Calculation error')
        }
      } finally {
        if (seqRef.current === requestId) {
          setIsCalculating(false)
        }
      }
    }, delayMs)

    return () => {
      window.clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialized, delayMs])

  return { data, isCalculating, error }
}
