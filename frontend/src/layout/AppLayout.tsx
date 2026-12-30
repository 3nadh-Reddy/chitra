import clsx from 'clsx'
import { Suspense } from 'react'
import { NavLink, Outlet } from 'react-router'

const links = [
  { to: '/carriers', label: 'Carriers' },
  { to: '/rate-cards', label: 'Rate cards' },
  { to: '/shipments', label: 'Shipments' },
  { to: '/invoices', label: 'Invoices' },
  { to: '/components', label: 'Components' },
]

export function AppLayout() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-2 px-4 py-3">
          <span className="font-semibold">Freight Invoice Audit</span>
          <nav className="flex gap-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  clsx(
                    'rounded-md px-3 py-1.5 text-sm font-medium',
                    isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100',
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8">
        <Suspense fallback={<p className="text-sm text-slate-500">Loading…</p>}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  )
}
