import { Dialog, DialogPanel } from '@headlessui/react'
import { Suspense, useState } from 'react'
import { Outlet } from 'react-router'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

export function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen lg:pl-60">
      <aside className="fixed inset-y-0 left-0 hidden w-60 lg:block">
        <Sidebar />
      </aside>

      <Dialog open={menuOpen} onClose={setMenuOpen} className="relative z-30 lg:hidden">
        <div aria-hidden className="fixed inset-0 bg-navy-900/50" />
        <DialogPanel aria-label="Menu" className="fixed inset-y-0 left-0 w-64">
          <Sidebar onNavigate={() => setMenuOpen(false)} />
        </DialogPanel>
      </Dialog>

      <Topbar onOpenMenu={() => setMenuOpen(true)} />

      <main className="mx-auto max-w-7xl px-4 py-6 lg:px-6">
        <Suspense fallback={<p className="text-sm text-navy-500">Loading…</p>}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  )
}
