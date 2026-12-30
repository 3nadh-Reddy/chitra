import { api } from '../../api/client'
import { DataPage, type Column } from '../../components/DataPage'
import { formatDate, formatMoney, formatNumber } from '../../format'

interface InvoiceLine {
  id: number
  invoiceId: number
  invoiceNo: string
  invoiceDate: string
  carrierName: string
  sourceType: string
  status: string
  shipmentReference: string
  billedWeightKg: number
  ratePerKg: number
  freightAmount: number
  fuelSurchargePct: number
  fuelSurchargeAmount: number
  detentionAmount: number
  loadingAmount: number
  totalAmount: number
}

const load = (signal: AbortSignal) => api.get<InvoiceLine[]>('/invoices', signal)

const columns: Column<InvoiceLine>[] = [
  { heading: 'Invoice', cell: (i) => i.invoiceNo },
  { heading: 'Date', cell: (i) => formatDate(i.invoiceDate) },
  { heading: 'Carrier', cell: (i) => i.carrierName },
  { heading: 'Shipment', cell: (i) => i.shipmentReference },
  { heading: 'Source', cell: (i) => i.sourceType },
  { heading: 'Status', cell: (i) => i.status },
  { heading: 'Billed kg', numeric: true, cell: (i) => formatNumber(i.billedWeightKg) },
  { heading: 'Rate/kg', numeric: true, cell: (i) => formatMoney(i.ratePerKg) },
  { heading: 'Freight', numeric: true, cell: (i) => formatMoney(i.freightAmount) },
  { heading: 'Fuel %', numeric: true, cell: (i) => formatNumber(i.fuelSurchargePct) },
  { heading: 'Fuel', numeric: true, cell: (i) => formatMoney(i.fuelSurchargeAmount) },
  { heading: 'Detention', numeric: true, cell: (i) => formatMoney(i.detentionAmount) },
  { heading: 'Loading', numeric: true, cell: (i) => formatMoney(i.loadingAmount) },
  { heading: 'Total', numeric: true, cell: (i) => formatMoney(i.totalAmount) },
]

export function InvoicesPage() {
  return (
    <DataPage title="Invoices" load={load} columns={columns} rowKey={(i) => i.id} emptyText="No invoices yet." />
  )
}
