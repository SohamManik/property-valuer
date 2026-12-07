import { Building2, FilePlus2, FolderKanban } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'

import { cn } from '@/lib/utils'

interface LayoutProps {
  children: React.ReactNode
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Sidebar on desktop, slim top bar on tablet/mobile */}
      <aside className="no-print border-b border-slate-200 bg-white lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r lg:flex lg:flex-col lg:justify-between">
        <div>
          <div className="flex items-center justify-between px-5 py-4 lg:py-6 border-b border-slate-100">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-700 text-white shadow-xs group-hover:bg-sky-800 transition-colors">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <div className="text-base font-bold tracking-tight text-slate-900 leading-tight">
                  ValuDesk
                </div>
                <div className="text-[11px] font-medium text-slate-500 leading-tight mt-0.5">
                  Anirudh Constructions and Consultants
                </div>
              </div>
            </Link>

            <nav className="flex items-center gap-2 lg:hidden">
              <NavLink
                to="/"
                end
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                    isActive
                      ? 'bg-sky-50 text-sky-800'
                      : 'text-slate-600 hover:bg-slate-100',
                  )
                }
              >
                Cases
              </NavLink>
              <NavLink
                to="/cases/new"
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors',
                    isActive
                      ? 'bg-sky-700 text-white'
                      : 'bg-sky-700 text-white hover:bg-sky-800',
                  )
                }
              >
                + New Case
              </NavLink>
            </nav>
          </div>

          <nav className="hidden lg:flex lg:flex-col gap-1 p-3">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-sky-50 text-sky-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                )
              }
            >
              <FolderKanban className="h-4 w-4" />
              Valuation Cases
            </NavLink>
            <NavLink
              to="/cases/new"
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-sky-50 text-sky-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                )
              }
            >
              <FilePlus2 className="h-4 w-4" />
              New Case
            </NavLink>
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-slate-100 text-xs text-slate-400">
          <div className="font-medium text-slate-500">Local Single-User Mode</div>
          <div className="mt-0.5">Dummy / anonymised demo data</div>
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
