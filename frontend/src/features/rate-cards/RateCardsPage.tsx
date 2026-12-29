import { api } from '../../api/client'
import { DataPage, type Column } from '../../components/DataPage'
import { formatDate, formatMoney, formatNumber } from '../../format'

interface RateCardRow {
  slabId: number
  carrierName: string
  contractNo: string
  version: number
  validFrom: string
  validTo: string | null
  origin: string
  destination: string
  minWeightKg: number
  maxWeightKg: number | null
  ratePerKg: number
  fuelSurchargePct: number
  freeDetentionHours: number
  detentionRatePerHour: number
  loadingCharge: number
  minimumFreight: number
}

const load = (signal: AbortSignal) => api.get<RateCardRow[]>('/rate-cards', signal)

const columns: Column<RateCardRow>[] = [
  { heading: 'Carrier', cell: (r) => r.carrierName },
  { heading: 'Contract', cell: (r) => `${r.contractNo} v${r.version}` },
  { heading: 'Valid from', cell: (r) => formatDate(r.validFrom) },
  { heading: 'Valid to', cell: (r) => formatDate(r.validTo) },
  { heading: 'Lane', cell: (r) => `${r.origin} → ${r.destination}` },
  {
    heading: 'Weight slab (kg)',
    cell: (r) =>
      r.maxWeightKg === null
        ? `above ${formatNumber(r.minWeightKg)}`
        : `${formatNumber(r.minWeightKg)} – ${formatNumber(r.maxWeightKg)}`,
  },
  { heading: 'Rate/kg', numeric: true, cell: (r) => formatMoney(r.ratePerKg) },
  { heading: 'Fuel %', numeric: true, cell: (r) => formatNumber(r.fuelSurchargePct) },
  { heading: 'Free hours', numeric: true, cell: (r) => formatNumber(r.freeDetentionHours) },
  { heading: 'Detention/hour', numeric: true, cell: (r) => formatMoney(r.detentionRatePerHour) },
  { heading: 'Loading', numeric: true, cell: (r) => formatMoney(r.loadingCharge) },
  { heading: 'Minimum freight', numeric: true, cell: (r) => formatMoney(r.minimumFreight) },
]

export function RateCardsPage() {
  return (
    <DataPage
      title="Rate cards"
      load={load}
      columns={columns}
      rowKey={(r) => r.slabId}
      emptyText="No rate cards yet."
    />
  )
}
