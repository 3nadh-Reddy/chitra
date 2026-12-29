import { api } from '../../api/client'
import { DataPage, type Column } from '../../components/DataPage'
import { formatDate, formatNumber } from '../../format'

interface Shipment {
  id: number
  shipmentNo: string
  carrierName: string
  origin: string
  destination: string
  shipmentDate: string
  bookedWeightKg: number
  weighbridgeNetKg: number | null
  packagesDispatched: number
  packagesDelivered: number | null
  destinationGateHours: number | null
}

const load = (signal: AbortSignal) => api.get<Shipment[]>('/shipments', signal)

const columns: Column<Shipment>[] = [
  { heading: 'Shipment', cell: (s) => s.shipmentNo },
  { heading: 'Carrier', cell: (s) => s.carrierName },
  { heading: 'Lane', cell: (s) => `${s.origin} → ${s.destination}` },
  { heading: 'Date', cell: (s) => formatDate(s.shipmentDate) },
  { heading: 'Booked kg', numeric: true, cell: (s) => formatNumber(s.bookedWeightKg) },
  { heading: 'Weighbridge kg', numeric: true, cell: (s) => formatNumber(s.weighbridgeNetKg) },
  { heading: 'Dispatched', numeric: true, cell: (s) => formatNumber(s.packagesDispatched) },
  { heading: 'Delivered', numeric: true, cell: (s) => formatNumber(s.packagesDelivered) },
  { heading: 'Destination gate hours', numeric: true, cell: (s) => formatNumber(s.destinationGateHours) },
]

export function ShipmentsPage() {
  return (
    <DataPage title="Shipments" load={load} columns={columns} rowKey={(s) => s.id} emptyText="No shipments yet." />
  )
}
