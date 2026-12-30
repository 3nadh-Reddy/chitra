import clsx from 'clsx'
import { useState } from 'react'
import { Button, Card, Dropdown } from '../../components/ui'
import { monthly } from './sampleData'

const series = [
  { key: 'spend', label: 'Total Spend', color: 'bg-series-1' },
  { key: 'recovered', label: 'Recovered', color: 'bg-series-2' },
] as const

type View = 'both' | 'spend' | 'recovered'

const views: { value: View; label: string }[] = [
  { value: 'both', label: 'Spend vs Recovery' },
  { value: 'spend', label: 'Spend only' },
  { value: 'recovered', label: 'Recovered only' },
]

const ticks = [15, 10, 5, 0]
const max = ticks[0]

export function TrendChart() {
  const [view, setView] = useState<View>('both')
  const [asTable, setAsTable] = useState(false)
  const shown = series.filter((s) => view === 'both' || view === s.key)

  return (
    <Card
      title="Spend & Savings Trend"
      icon="chart"
      action={
        <div className="w-48">
          <Dropdown label="Series shown" hideLabel options={views} value={view} onChange={setView} />
        </div>
      }
    >
      <div className="mb-3 flex flex-wrap items-center justify-end gap-4 text-xs">
        {shown.map((s) => (
          <span key={s.key} className="flex items-center gap-1.5">
            <span aria-hidden className={clsx('size-3 rounded-full', s.color)} />
            {s.label}
          </span>
        ))}
        <Button variant="ghost" size="sm" aria-pressed={asTable} onClick={() => setAsTable(!asTable)}>
          {asTable ? 'Show chart' : 'Show table'}
        </Button>
      </div>

      {asTable ? (
        <table className="w-full text-right text-sm tabular-nums">
          <thead>
            <tr className="border-b border-navy-100">
              <th className="py-1 text-left">Month</th>
              {shown.map((s) => (
                <th key={s.key}>{s.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {monthly.map((row) => (
              <tr key={row.month}>
                <td className="py-1 text-left">{row.month}</td>
                {shown.map((s) => (
                  <td key={s.key}>₹{row[s.key].toFixed(1)}L</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="flex gap-2">
          <div aria-hidden className="flex h-44 flex-col justify-between text-right text-xs text-navy-600">
            {ticks.map((t) => (
              <span key={t} className="h-0 -translate-y-2">
                {t}L
              </span>
            ))}
          </div>
          <div className="flex-1">
            <div className="relative h-44">
              {ticks.map((t) => (
                <div
                  key={t}
                  aria-hidden
                  className="absolute inset-x-0 border-t border-navy-100"
                  style={{ bottom: `${(t / max) * 100}%` }}
                />
              ))}
              <div className="absolute inset-0 flex">
                {monthly.map((row) => (
                  <div key={row.month} className="group relative flex flex-1 items-end justify-center gap-0.5">
                    {shown.map((s) => (
                      <div
                        key={s.key}
                        tabIndex={0}
                        role="img"
                        aria-label={`${row.month} ${s.label}: ${row[s.key]} lakh rupees`}
                        className={clsx('w-5 max-w-[40%] rounded-t hover:brightness-110', s.color)}
                        style={{ height: `${(row[s.key] / max) * 100}%` }}
                      />
                    ))}
                    <div className="pointer-events-none absolute -top-2 z-10 hidden rounded-lg bg-navy-900 px-3 py-1.5 text-xs whitespace-nowrap text-white group-focus-within:block group-hover:block">
                      {shown.map((s) => (
                        <p key={s.key}>
                          {s.label}: ₹{row[s.key].toFixed(1)}L
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div aria-hidden className="mt-2 flex text-xs text-navy-600">
              {monthly.map((row) => (
                <span key={row.month} className="flex-1 text-center">
                  {row.month}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </Card>
  )
}
