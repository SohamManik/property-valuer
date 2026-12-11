import { Building2, Eye, EyeOff, Loader2, Lock } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useAuth } from '@/hooks/useAuth'
import { api } from '@/lib/api'

type ServerStatus = 'checking' | 'ready' | 'waking'

export function LoginPage() {
  const { isAuthenticated, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const fromPath = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || '/'

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [serverStatus, setServerStatus] = useState<ServerStatus>('checking')

  useEffect(() => {
    let active = true
    let retryTimer: number | undefined

    const ping = async () => {
      const ok = await api.healthCheck()
      if (!active) return
      if (ok) {
        setServerStatus('ready')
      } else {
        setServerStatus('waking')
        retryTimer = window.setTimeout(ping, 4000)
      }
    }

    ping()
    return () => {
      active = false
      if (retryTimer) window.clearTimeout(retryTimer)
    }
  }, [])

  if (isAuthenticated) {
    return <Navigate to={fromPath} replace />
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const trimmedUser = username.trim()
    if (!trimmedUser || !password) {
      setErrorMessage('Please enter both username/email and password.')
      return
    }

    setErrorMessage(null)
    setIsSubmitting(true)
    try {
      await signIn(trimmedUser, password)
      toast.success('Signed in successfully')
      navigate(fromPath, { replace: true })
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Unable to sign in')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px] flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
            <Building2 className="h-6 w-6" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            Property Valuer
          </h1>
          <p className="mt-1 text-sm font-medium text-slate-500">
            Anirudh Const. and Consultants
          </p>
        </div>

        <Card className="border-slate-200 bg-white shadow-md">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Lock className="h-4 w-4 text-slate-700" />
                Valuer Portal Sign In
              </CardTitle>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                <span
                  className={`h-2 w-2 rounded-full ${
                    serverStatus === 'ready'
                      ? 'bg-emerald-500'
                      : 'bg-amber-400 animate-pulse'
                  }`}
                />
                {serverStatus === 'ready'
                  ? 'Server ready'
                  : serverStatus === 'waking'
                    ? 'Waking server...'
                    : 'Connecting...'}
              </span>
            </div>
            <CardDescription>
              Sign in with your firm credentials to access valuation cases and reports.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMessage ? (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
                  {errorMessage}
                </div>
              ) : null}

              <div>
                <Label htmlFor="login-username">Username or Email</Label>
                <Input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  placeholder="Enter username or firm email"
                  className="mt-1.5"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>

              <div>
                <Label htmlFor="login-password">Password</Label>
                <div className="relative mt-1.5">
                  <Input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="Enter password"
                    className="pr-10"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isSubmitting}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-slate-900 hover:bg-sky-900"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-slate-500">
          Anirudh Const. and Consultants · Valuation &amp; Technical Advisory
        </p>
      </div>
    </div>
  )
}
