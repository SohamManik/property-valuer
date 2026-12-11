import { Building2, FilePlus2, FolderKanban, LogOut, MapPin } from 'lucide-react'
import { Link, NavLink, useNavigate } from 'react-router-dom'

import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'

interface LayoutProps {
  children: React.ReactNode
}

function getInitials(name: string): string {
  const parts = name
    .replace(/\bEr\.\s*/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) return 'PV'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function Layout({ children }: LayoutProps) {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = () => {
    signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Sidebar on desktop, slim top bar on tablet/mobile */}
      <aside className="no-print border-b border-slate-200 bg-white lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r lg:flex lg:flex-col lg:justify-between">
        <div>
          <div className="flex items-center justify-between px-5 py-4 lg:py-5 border-b border-slate-100">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white shadow-xs group-hover:bg-sky-900 transition-colors">
                <Building2 className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[15px] font-bold tracking-tight text-slate-900 leading-tight">
                  Property Valuer
                </div>
                <div className="text-[11px] font-medium text-slate-500 leading-tight mt-0.5 truncate">
                  Anirudh Const. and Consultants
                </div>
              </div>
            </Link>

            <nav className="flex items-center gap-1.5 lg:hidden">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors',
                    isActive
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100',
                  )
                }
              >
                Cases
              </NavLink>
              <NavLink
                to="/rates"
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors',
                    isActive
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100',
                  )
                }
              >
                Rates
              </NavLink>
              <NavLink
                to="/cases/new"
                className="rounded-lg bg-sky-800 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-sky-900 transition-colors"
              >
                + New
              </NavLink>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                title="Sign Out"
                onClick={handleSignOut}
              >
                <LogOut className="h-4 w-4 text-slate-500" />
              </Button>
            </nav>
          </div>

          <div className="hidden lg:block px-3 pt-4">
            <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
              Workspace
            </div>
            <nav className="flex flex-col gap-1">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                  )
                }
              >
                <FolderKanban className="h-4 w-4" />
                Valuation Cases
              </NavLink>
              <NavLink
                to="/rates"
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                  )
                }
              >
                <MapPin className="h-4 w-4" />
                Locality Rates
              </NavLink>
              <NavLink
                to="/cases/new"
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                  )
                }
              >
                <FilePlus2 className="h-4 w-4" />
                New Case
              </NavLink>
            </nav>
          </div>
        </div>

        <div className="hidden lg:block px-3 py-4 border-t border-slate-100 space-y-3">
          {user ? (
            <div className="flex items-center justify-between gap-2 rounded-lg bg-slate-50 px-2.5 py-2 border border-slate-200/80">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-900 text-[11px] font-bold text-white">
                  {getInitials(user.full_name)}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-800 truncate">
                    {user.full_name}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">{user.username}</div>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                title="Sign Out"
                aria-label="Sign Out"
                onClick={handleSignOut}
              >
                <LogOut className="h-4 w-4 text-slate-500 hover:text-slate-900" />
              </Button>
            </div>
          ) : null}

          <div className="px-2">
            <div className="text-[11px] font-semibold text-slate-700">
              Anirudh Const. and Consultants
            </div>
            <div className="mt-0.5 text-[11px] text-slate-400">
              Valuation &amp; Technical Advisory
            </div>
          </div>
        </div>
      </aside>

      <main className="flex-1 min-w-0">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 print-container">
          {children}
        </div>
      </main>
    </div>
  )
}
