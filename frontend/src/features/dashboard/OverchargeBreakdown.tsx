import { useState } from 'react'
import { Card } from '../../components/ui'
import { overcharges } from './sampleData'

export function OverchargeBreakdown() {
  const [active, setActive] = useState<string>()
  const selected = overcharges.find((o) => o.label === active)

  return (
    <Card title="Overcharge Breakdown" icon="shield">
      <div className="flex flex-wrap items-center justify-center gap-4">
        <div className="relative size-36 shrink-0">
          <svg aria-hidden viewBox="0 0 42 42" className="size-full -rotate-90">
            {overcharges.map((slice, index) => {
              const start = overcharges.slice(0, index).reduce((sum, o) => sum + o.share, 0)
              return (
                // pathLength 100 makes dash lengths read as percentages; the 0.8 gap separates slices.
                <circle
                  key={slice.label}
                  cx="21"
                  cy="21"
                  r="16"
                  fill="none"
                  pathLength="100"
                  stroke={slice.color}
                  strokeWidth={active === slice.label ? 9 : 7.5}
                  strokeDasharray={`${slice.share - 0.8} ${100 - slice.share + 0.8}`}
                  strokeDashoffset={-start}
                  onMouseEnter={() => setActive(slice.label)}
                  onMouseLeave={() => setActive(undefined)}
                />
              )
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
            <p className="text-xl font-extrabold">{selected ? `${selected.share}%` : '₹1.8L'}</p>
            <p className="text-xs">{selected ? selected.label.split(' ')[0] : 'Total'}</p>
          </div>
        </div>

        <ul className="min-w-44 flex-1 space-y-2 text-xs">
          {overcharges.map((slice) => (
            <li
              key={slice.label}
              className="flex items-center gap-2"
              onMouseEnter={() => setActive(slice.label)}
              onMouseLeave={() => setActive(undefined)}
            >
              <span aria-hidden className="size-2.5 rounded-full" style={{ background: slice.color }} />
              {slice.label}
              <span className="ml-auto font-bold tabular-nums">{slice.share}%</span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  )
}
