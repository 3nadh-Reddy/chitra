import { useState } from 'react'
import { Link } from 'react-router'
import { Badge, Dropdown, Icon } from '../../components/ui'
import { CarrierPerformance } from './CarrierPerformance'
import { OverchargeBreakdown } from './OverchargeBreakdown'
import { RecentInvoices } from './RecentInvoices'
import { stats } from './sampleData'
import { StatCard } from './StatCard'
import { TrendChart } from './TrendChart'

const periods = [
  { value: '30', label: 'Last 30 Days' },
  { value: '90', label: 'Last 90 Days' },
  { value: '365', label: 'Last 12 Months' },
]

export function DashboardPage() {
  // Not applied to anything yet: the figures below are fixed sample data.
  const [period, setPeriod] = useState('30')

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Executive Dashboard</h1>
          <p className="text-navy-700">Real-time insights into your freight spend and audit performance</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge tone="warning">Sample data</Badge>
          <div className="w-44">
            <Dropdown label="Period" hideLabel options={periods} value={period} onChange={setPeriod} />
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-[5fr_3.5fr_3.5fr]">
        <TrendChart />
        <OverchargeBreakdown />
        <CarrierPerformance />
      </div>

      <div className="grid gap-3 xl:grid-cols-[1fr_17rem]">
        <RecentInvoices />
        <aside className="flex flex-col items-start justify-center gap-3 rounded-2xl bg-linear-to-br from-navy-800 via-navy-500 to-brand-300 p-5 text-white shadow-card">
          <Icon name="shield" className="size-12 text-peri-200" />
          <h2 className="text-2xl leading-tight font-bold">Complete Freight Audit Visibility</h2>
          <p className="text-sm">From invoice to recovery — all in one place.</p>
          <Link
            to="/audit"
            className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
          >
            Explore Features →
          </Link>
        </aside>
      </div>
    </div>
  )
}
