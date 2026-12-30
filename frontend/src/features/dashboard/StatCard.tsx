import clsx from 'clsx'
import { Icon } from '../../components/ui'
import type { Stat } from './sampleData'

function Sparkline({ points, className }: { points: number[]; className: string }) {
  const max = Math.max(...points)
  const line = points.map((v, i) => `${(i / (points.length - 1)) * 100},${30 - (v / max) * 26}`).join(' L')

  return (
    <svg aria-hidden viewBox="0 0 100 32" preserveAspectRatio="none" className={clsx('mt-2 h-9 w-full', className)}>
      <path d={`M${line} L100,32 L0,32 Z`} fill="currentColor" opacity="0.15" />
      <path d={`M${line}`} fill="none" stroke="currentColor" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export function StatCard({ label, value, change, icon, accent, trend }: Stat) {
  return (
    <div className="rounded-2xl border border-white/70 bg-cream-50 p-4 shadow-card">
      <div className="flex items-start gap-4">
        <span
          className={clsx(
            'grid size-14 shrink-0 place-items-center rounded-2xl',
            accent ? 'bg-brand-100 text-brand-600' : 'bg-peri-200 text-navy-700',
          )}
        >
          <Icon name={icon} className="size-7" />
        </span>
        <div>
          <p className="text-3xl leading-tight font-extrabold">{value}</p>
          <p className="text-sm text-navy-700">{label}</p>
          <p className="mt-1 text-sm font-bold text-green-700">
            <span aria-hidden>↑ </span>
            <span className="sr-only">Up </span>
            {change}
          </p>
        </div>
      </div>
      <Sparkline points={trend} className={accent ? 'text-series-2' : 'text-series-1'} />
    </div>
  )
}
