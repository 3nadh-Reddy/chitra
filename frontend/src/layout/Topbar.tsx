import { Icon } from '../components/ui/Icon'
import { currentUser } from './brand'

export function Topbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  return (
    <header className="flex items-center gap-3 border-b border-navy-100 bg-cream-100 px-4 py-3 lg:px-6">
      <button type="button" aria-label="Open menu" className="rounded-lg p-2 lg:hidden" onClick={onOpenMenu}>
        <Icon name="menu" />
      </button>

      <label className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-navy-200 bg-cream-50 px-4 py-2 sm:max-w-xl">
        <Icon name="search" className="size-5 shrink-0 text-navy-600" />
        <span className="sr-only">Search</span>
        {/* Read-only until there is a search endpoint. */}
        <input
          type="search"
          readOnly
          title="Search is not available yet"
          placeholder="Search invoices, shipments, carriers…"
          className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-navy-500"
        />
      </label>

      <div className="ml-auto flex items-center gap-5">
        <span role="img" aria-label="3 notifications" className="relative hidden sm:block">
          <Icon name="bell" className="size-6" />
          <span className="absolute -top-2 -right-2 grid size-4.5 place-items-center rounded-full bg-brand-500 text-[10px] font-bold text-white">
            3
          </span>
        </span>
        <span className="flex items-center gap-2 text-sm font-semibold">
          <span aria-hidden className="grid size-9 place-items-center rounded-full bg-navy-800 text-white">
            {currentUser.initials}
          </span>
          <span className="hidden sm:inline">{currentUser.name}</span>
        </span>
      </div>
    </header>
  )
}
