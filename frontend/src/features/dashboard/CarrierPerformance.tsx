import clsx from 'clsx'
import { Link } from 'react-router'
import { Card } from '../../components/ui'
import { carriers } from './sampleData'

export function CarrierPerformance() {
  return (
    <Card
      title="Carrier Performance"
      icon="trophy"
      action={
        <Link to="/carriers" className="text-sm font-semibold text-navy-700 hover:underline">
          View Details →
        </Link>
      }
    >
      <ul className="space-y-2">
        {carriers.map((carrier) => (
          <li key={carrier.name} className="flex items-center gap-3 rounded-xl border border-navy-100 p-2.5">
            <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-peri-100 font-bold">
              {carrier.name[0]}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">{carrier.name}</p>
              <p className="text-xs text-navy-600">{carrier.accuracy}% Accuracy</p>
            </div>
            <div aria-hidden className="h-2 w-24 rounded-full bg-navy-100">
              <div
                className={clsx('h-full rounded-full', carrier.accuracy >= 92 ? 'bg-series-1' : 'bg-series-2')}
                style={{ width: `${carrier.accuracy}%` }}
              />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  )
}
