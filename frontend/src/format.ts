const number = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 })
const rupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })

export const formatNumber = (value: number | null) => (value === null ? '—' : number.format(value))

export const formatMoney = (value: number) => rupees.format(value)

/** The API sends dates as "2026-11-02T00:00:00"; only the date part is meaningful. */
export const formatDate = (value: string | null) => (value === null ? '—' : value.slice(0, 10))
