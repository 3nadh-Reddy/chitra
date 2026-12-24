import { useState, type ReactNode } from 'react'
import { Button, DatePicker, DateRangePicker, Dropdown, MultiSelect, TextInput, type DateRange } from '../components/ui'

const errorTypes = [
  { value: 'weight', label: 'Weight above weighbridge' },
  { value: 'rate', label: 'Rate above contract' },
  { value: 'fuel', label: 'Fuel surcharge above contract' },
  { value: 'detention', label: 'Excess detention' },
  { value: 'loading', label: 'Excess loading charge' },
  { value: 'short', label: 'Short delivery billed in full' },
  { value: 'duplicate', label: 'Duplicate invoice' },
]

const statuses = [
  { value: 'approved', label: 'Approved' },
  { value: 'flagged', label: 'Flagged' },
  { value: 'disputed', label: 'Disputed' },
]

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4">
      <h2 className="mb-3 font-semibold">{title}</h2>
      {children}
    </section>
  )
}

export function ComponentsPage() {
  const [date, setDate] = useState<Date>()
  const [range, setRange] = useState<DateRange>()
  const [status, setStatus] = useState<string | null>(null)
  const [selected, setSelected] = useState<string[]>([])
  const [text, setText] = useState('')

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Components</h1>

      <Section title="Buttons">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="ghost">Ghost</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
          <Button loading>Saving</Button>
          <Button disabled>Disabled</Button>
        </div>
      </Section>

      <Section title="Dates">
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <DatePicker label="Shipment date" value={date} onChange={setDate} />
          <DateRangePicker label="Invoice period" value={range} onChange={setRange} />
        </div>
      </Section>

      <Section title="Selection and input">
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <Dropdown label="Invoice status" options={statuses} value={status} onChange={setStatus} />
          <MultiSelect label="Error types" options={errorTypes} value={selected} onChange={setSelected} />
          <TextInput label="Invoice number" value={text} onChange={(event) => setText(event.target.value)} />
          <TextInput label="With error" error="This field is required." defaultValue="" />
        </div>
      </Section>
    </div>
  )
}
