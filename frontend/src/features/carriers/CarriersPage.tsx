import { useEffect, useState, type FormEvent } from 'react'
import { ApiError } from '../../api/client'
import { Button, TextInput } from '../../components/ui'
import { createCarrier, getCarriers, type Carrier, type NewCarrier } from './api'

const emptyForm: NewCarrier = { code: '', name: '', email: '', gstin: '' }

const fields: { key: keyof NewCarrier; label: string }[] = [
  { key: 'code', label: 'Code' },
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email (optional)' },
  { key: 'gstin', label: 'GSTIN (optional)' },
]

export function CarriersPage() {
  const [carriers, setCarriers] = useState<Carrier[]>()
  const [loadError, setLoadError] = useState<string>()
  const [form, setForm] = useState(emptyForm)
  const [saveError, setSaveError] = useState<ApiError>()
  const [saving, setSaving] = useState(false)
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    getCarriers(controller.signal)
      .then((data) => {
        setCarriers(data)
        setLoadError(undefined)
      })
      .catch((error: Error) => {
        if (!controller.signal.aborted) setLoadError(error.message)
      })
    return () => controller.abort()
  }, [version])

  async function submit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setSaveError(undefined)
    try {
      await createCarrier(form)
      setForm(emptyForm)
      setVersion((current) => current + 1)
    } catch (error) {
      setSaveError(error instanceof ApiError ? error : new ApiError(0, 'Could not reach the server.'))
    } finally {
      setSaving(false)
    }
  }

  // The API keys validation errors by C# property name (Code, Name, ...).
  const fieldError = (key: string) => saveError?.errors[key[0].toUpperCase() + key.slice(1)]?.[0]
  const hasFieldErrors = Object.keys(saveError?.errors ?? {}).length > 0

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Carriers</h1>

      <form onSubmit={submit} className="rounded-2xl border border-navy-100 bg-cream-50 shadow-card p-4">
        <div className="grid items-start gap-4 sm:grid-cols-2">
          {fields.map(({ key, label }) => (
            <TextInput
              key={key}
              label={label}
              value={form[key]}
              error={fieldError(key)}
              onChange={(event) => setForm({ ...form, [key]: event.target.value })}
            />
          ))}
        </div>
        {saveError && !hasFieldErrors && (
          <p role="alert" className="mt-3 text-sm text-red-600">
            {saveError.message}
          </p>
        )}
        <div className="mt-4">
          <Button type="submit" loading={saving}>
            Add carrier
          </Button>
        </div>
      </form>

      {loadError && (
        <p role="alert" className="text-sm text-red-600">
          Could not load carriers: {loadError}
        </p>
      )}
      {!carriers && !loadError && <p className="text-sm text-navy-500">Loading…</p>}
      {carriers?.length === 0 && <p className="text-sm text-navy-500">No carriers yet.</p>}
      {carriers && carriers.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-navy-100 bg-cream-50 shadow-card">
          <table className="w-full text-left text-sm">
            <thead className="bg-peri-100 text-navy-700">
              <tr>
                {['Code', 'Name', 'Email', 'GSTIN'].map((heading) => (
                  <th key={heading} className="px-4 py-2 font-medium">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100">
              {carriers.map((carrier) => (
                <tr key={carrier.id}>
                  <td className="px-4 py-2 font-medium">{carrier.code}</td>
                  <td className="px-4 py-2">{carrier.name}</td>
                  <td className="px-4 py-2">{carrier.email ?? '—'}</td>
                  <td className="px-4 py-2">{carrier.gstin ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
