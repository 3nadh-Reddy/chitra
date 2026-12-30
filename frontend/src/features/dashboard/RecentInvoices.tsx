import clsx from 'clsx'
import { Link } from 'react-router'
import { Badge, Card } from '../../components/ui'
import { formatMoney } from '../../format'
import { recentInvoices, type RecentInvoice } from './sampleData'

const actionStyles: Record<RecentInvoice['action'], string> = {
  Review: 'bg-navy-700 text-white hover:bg-navy-800',
  Resolve: 'bg-peri-200 text-navy-800 hover:bg-peri-300',
  View: 'bg-peri-200 text-navy-800 hover:bg-peri-300',
}

export function RecentInvoices({ className }: { className?: string }) {
  return (
    <Card
      title="Recent Invoices"
      icon="invoice"
      className={className}
      action={
        <Link to="/invoices" className="text-sm font-semibold text-navy-700 hover:underline">
          View All →
        </Link>
      }
    >
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-peri-100">
            <tr>
              {['Invoice #', 'Carrier', 'Lane', 'Amount', 'Status', 'Audit Result', 'Action'].map((heading) => (
                <th key={heading} className="px-3 py-2 font-semibold">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-navy-100">
            {recentInvoices.map((invoice) => (
              <tr key={invoice.invoiceNo}>
                <td className="px-3 py-2">{invoice.invoiceNo}</td>
                <td className="px-3 py-2 font-medium">{invoice.carrier}</td>
                <td className="px-3 py-2">{invoice.lane}</td>
                <td className="px-3 py-2 tabular-nums">{formatMoney(invoice.amount).replace('.00', '')}</td>
                <td className="px-3 py-2">
                  <Badge tone={invoice.tone}>{invoice.status}</Badge>
                </td>
                <td className="px-3 py-2">{invoice.result}</td>
                <td className="px-3 py-2">
                  <Link
                    to="/invoices"
                    aria-label={`${invoice.action} ${invoice.invoiceNo}`}
                    className={clsx(
                      'inline-block w-20 rounded-md py-1 text-center text-xs font-semibold',
                      actionStyles[invoice.action],
                    )}
                  >
                    {invoice.action}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
