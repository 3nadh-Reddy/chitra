import clsx from 'clsx'
import { NavLink } from 'react-router'
import { Icon, type IconName } from '../components/ui/Icon'
import { brand } from './brand'

const links: { to: string; label: string; icon: IconName }[] = [
  { to: '/dashboard', label: 'Dashboard', icon: 'home' },
  { to: '/invoices', label: 'Invoices', icon: 'invoice' },
  { to: '/audit', label: 'Audit Center', icon: 'shield' },
  { to: '/shipments', label: 'Shipments', icon: 'truck' },
  { to: '/rate-cards', label: 'Contracts', icon: 'contract' },
  { to: '/carriers', label: 'Carriers', icon: 'carriers' },
  { to: '/disputes', label: 'Disputes', icon: 'scale' },
  { to: '/analytics', label: 'Analytics', icon: 'chart' },
  { to: '/settings', label: 'Settings', icon: 'settings' },
]

function Truck() {
  return (
    <svg aria-hidden viewBox="0 0 220 110" className="w-full">
      <path d="M0 62C60 58 130 40 220 4v106H0z" fill="#ff7444" opacity="0.35" />
      <path d="M0 88C80 84 150 74 220 56v54H0z" fill="#243056" />
      <rect x="22" y="42" width="108" height="42" rx="4" fill="#c6cddf" />
      <path d="M134 56h26c10 0 18 10 20 20v8h-46z" fill="#9ba7c4" />
      <path d="M150 61h10c6 0 11 6 13 11h-23z" fill="#243056" />
      {[42, 64, 118, 164].map((x) => (
        <circle key={x} cx={x} cy="87" r="9" fill="#1b2442" stroke="#9ba7c4" strokeWidth="3" />
      ))}
      <path d="M0 101 220 93" stroke="#ffab8e" strokeWidth="2" />
    </svg>
  )
}

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col overflow-y-auto bg-linear-to-b from-navy-900 via-navy-800 to-navy-500 text-white">
      <div className="flex items-center gap-3 px-5 py-5">
        <svg aria-hidden viewBox="0 0 40 36" className="h-10 w-11 shrink-0">
          <path d="M16 0h8l16 36H30L20 13 10 36H0z" fill="#ff7444" />
          <path d="M14 27h12l4 9H10z" fill="#ffab8e" />
        </svg>
        <div>
          <p className="text-2xl leading-none font-extrabold tracking-wide">{brand.name}</p>
          <p className="mt-1 text-[11px] text-peri-200">{brand.tagline}</p>
        </div>
      </div>

      <nav aria-label="Main" className="flex flex-col gap-1 px-3">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-4 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors',
                'focus-visible:outline-2 focus-visible:outline-white',
                isActive ? 'bg-brand-500 text-white shadow-card' : 'text-peri-100 hover:bg-white/10',
              )
            }
          >
            <Icon name={link.icon} />
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-6">
        <Truck />
        <div className="bg-navy-900 px-5 pb-5">
          <p className="rounded-xl border border-white/20 px-4 py-3 font-bold">
            Smart Audit.
            <br />
            <span className="text-brand-500">Greater Savings.</span>
          </p>
        </div>
      </div>
    </div>
  )
}
