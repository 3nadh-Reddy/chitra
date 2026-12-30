import clsx from 'clsx'
import { useEffect, useState, type ReactNode } from 'react'

export interface Column<T> {
  heading: string
  cell: (row: T) => ReactNode
  numeric?: boolean
}

interface Props<T> {
  title: string
  load: (signal: AbortSignal) => Promise<T[]>
  columns: Column<T>[]
  rowKey: (row: T) => number
  emptyText: string
}

/** A read-only list page. `load` must be a stable function, or it is fetched on every render. */
export function DataPage<T>({ title, load, columns, rowKey, emptyText }: Props<T>) {
  const [rows, setRows] = useState<T[]>()
  const [error, setError] = useState<string>()

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal)
      .then(setRows)
      .catch((failure: Error) => {
        if (!controller.signal.aborted) setError(failure.message)
      })
    return () => controller.abort()
  }, [load])

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">{title}</h1>
      {error && (
        <p role="alert" className="text-sm text-red-600">
          Could not load {title.toLowerCase()}: {error}
        </p>
      )}
      {!rows && !error && <p className="text-sm text-navy-500">Loading…</p>}
      {rows?.length === 0 && <p className="text-sm text-navy-500">{emptyText}</p>}
      {rows && rows.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-navy-100 bg-cream-50 shadow-card">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-peri-100 text-navy-700">
              <tr>
                {columns.map((column) => (
                  <th key={column.heading} className={clsx('px-3 py-2 font-medium', column.numeric && 'text-right')}>
                    {column.heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100">
              {rows.map((row) => (
                <tr key={rowKey(row)}>
                  {columns.map((column) => (
                    <td key={column.heading} className={clsx('px-3 py-2', column.numeric && 'text-right tabular-nums')}>
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
