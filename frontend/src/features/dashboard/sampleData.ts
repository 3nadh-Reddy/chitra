/*
 * Illustrative figures from the design mockup. Nothing here comes from the API:
 * the audit engine that would produce these numbers is not built yet.
 */
import type { BadgeTone, IconName } from '../../components/ui'

export interface Stat {
  label: string
  value: string
  change: string
  icon: IconName
  accent: boolean
  trend: number[]
}

export const stats: Stat[] = [
  { label: 'Total Freight Spend', value: '₹28.5L', change: '6.2%', icon: 'truck', accent: false, trend: [8, 12, 10, 14, 13, 18, 17, 24, 22, 30, 28, 34] },
  { label: 'Potential Overcharges', value: '₹1.8L', change: '4.1%', icon: 'shield', accent: true, trend: [6, 9, 8, 13, 10, 15, 14, 19, 18, 23, 29, 25] },
  { label: 'Recovered Amount', value: '₹1.2L', change: '12.5%', icon: 'check', accent: false, trend: [7, 8, 13, 12, 17, 15, 20, 19, 26, 24, 31, 34] },
  { label: 'Invoice Coverage', value: '92%', change: '1.2%', icon: 'invoice', accent: true, trend: [5, 9, 14, 12, 17, 16, 24, 23, 30, 28, 35, 31] },
]

/** Amounts in lakh rupees. */
export const monthly = [
  { month: 'Jul', spend: 10.4, recovered: 5.8 },
  { month: 'Aug', spend: 11.0, recovered: 6.9 },
  { month: 'Sep', spend: 11.8, recovered: 8.0 },
  { month: 'Oct', spend: 11.0, recovered: 7.1 },
  { month: 'Nov', spend: 11.8, recovered: 8.6 },
]

export const overcharges = [
  { label: 'Rate Overcharge', share: 35, color: 'var(--color-series-1)' },
  { label: 'Weight Overcharge', share: 28, color: 'var(--color-series-2)' },
  { label: 'Fuel Surcharge', share: 20, color: 'var(--color-series-3)' },
  { label: 'Other Charges', share: 17, color: 'var(--color-series-4)' },
]

export const carriers = [
  { name: 'Swift Logistics', accuracy: 98 },
  { name: 'BlueLine Transport', accuracy: 94 },
  { name: 'Apex Freight', accuracy: 90 },
]

export interface RecentInvoice {
  invoiceNo: string
  carrier: string
  lane: string
  amount: number
  status: string
  tone: BadgeTone
  result: string
  action: 'Review' | 'View' | 'Resolve'
}

export const recentInvoices: RecentInvoice[] = [
  { invoiceNo: 'INV-2026-0048', carrier: 'Swift Logistics', lane: 'Hyd → Blr', amount: 18500, status: 'Flagged', tone: 'warning', result: '₹2,450', action: 'Review' },
  { invoiceNo: 'INV-2026-0047', carrier: 'BlueLine Transport', lane: 'Hyd → Che', amount: 22000, status: 'Approved', tone: 'success', result: 'No Issues', action: 'View' },
  { invoiceNo: 'INV-2026-0046', carrier: 'Apex Freight', lane: 'Hyd → Blr', amount: 16200, status: 'Approved', tone: 'success', result: 'No Issues', action: 'View' },
  { invoiceNo: 'INV-2026-0045', carrier: 'Swift Logistics', lane: 'Hyd → Che', amount: 24800, status: 'Dispute', tone: 'danger', result: '₹3,200', action: 'Resolve' },
  { invoiceNo: 'INV-2026-0044', carrier: 'BlueLine Transport', lane: 'Hyd → Blr', amount: 20900, status: 'Processing', tone: 'info', result: '–', action: 'View' },
]
