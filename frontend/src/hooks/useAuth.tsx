import { useQueryClient } from '@tanstack/react-query'
import { createContext, useCallback, useContext, useEffect, useState } from 'react'

import { api, ApiError } from '@/lib/api'
import {
  AUTH_CHANGE_EVENT,
  clearStoredAuth,
  getStoredToken,
  getStoredUser,
  setStoredAuth,
} from '@/lib/auth'
import type { UserOut } from '@/lib/types'

interface AuthContextValue {
  user: UserOut | null
  token: string | null
  isAuthenticated: boolean
  isVerifying: boolean
  signIn: (username: string, password: string) => Promise<void>
  signOut: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient()
  const [token, setToken] = useState<string | null>(() => getStoredToken())
  const [user, setUser] = useState<UserOut | null>(() => getStoredUser())
  const [isVerifying, setIsVerifying] = useState<boolean>(() => Boolean(getStoredToken()))

  const syncFromStorage = useCallback(() => {
    setToken(getStoredToken())
    setUser(getStoredUser())
  }, [])

  useEffect(() => {
    window.addEventListener(AUTH_CHANGE_EVENT, syncFromStorage)
    window.addEventListener('storage', syncFromStorage)
    return () => {
      window.removeEventListener(AUTH_CHANGE_EVENT, syncFromStorage)
      window.removeEventListener('storage', syncFromStorage)
    }
  }, [syncFromStorage])

  useEffect(() => {
    let cancelled = false
    const currentToken = getStoredToken()
    if (!currentToken) {
      setIsVerifying(false)
      return
    }

    api
      .me()
      .then((profile) => {
        if (!cancelled) {
          setUser(profile)
          setStoredAuth(currentToken, profile)
        }
      })
      .catch((err) => {
        if (!cancelled && err instanceof ApiError && err.status === 401) {
          clearStoredAuth()
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsVerifying(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  const signIn = useCallback(async (username: string, password: string) => {
    const res = await api.login(username, password)
    setStoredAuth(res.access_token, res.user)
    setToken(res.access_token)
    setUser(res.user)
  }, [])

  const signOut = useCallback(() => {
    clearStoredAuth()
    setToken(null)
    setUser(null)
    queryClient.clear()
  }, [queryClient])

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(token),
        isVerifying,
        signIn,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
