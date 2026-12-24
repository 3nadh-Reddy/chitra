import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  Field,
  Label,
} from '@headlessui/react'
import { useState } from 'react'
import { controlClass, errorClass, labelClass, optionClass, panelClass } from './styles'
import type { ControlProps, Option } from './types'

interface MultiSelectProps<V extends string | number> extends ControlProps {
  options: Option<V>[]
  value: V[]
  onChange: (value: V[]) => void
}

export function MultiSelect<V extends string | number>({
  label,
  error,
  disabled,
  placeholder = 'Search…',
  options,
  value,
  onChange,
}: MultiSelectProps<V>) {
  const [query, setQuery] = useState('')

  const selected = options.filter((option) => value.includes(option.value))
  const matches = options.filter((option) => option.label.toLowerCase().includes(query.trim().toLowerCase()))

  return (
    <Field disabled={disabled}>
      <Label className={labelClass}>{label}</Label>
      <Combobox multiple immediate value={value} onChange={onChange} onClose={() => setQuery('')}>
        <div className="relative">
          <ComboboxInput
            className={`${controlClass(error)} pr-9`}
            placeholder={placeholder}
            onChange={(event) => setQuery(event.target.value)}
          />
          <ComboboxButton className="absolute inset-y-0 right-0 px-3 text-slate-400" aria-label={`Show ${label}`}>
            ▾
          </ComboboxButton>
        </div>
        <ComboboxOptions anchor="bottom start" className={`${panelClass} w-(--input-width) p-1 empty:invisible`}>
          {matches.map((option) => (
            <ComboboxOption key={option.value} value={option.value} className={optionClass}>
              {option.label}
              <span aria-hidden className="invisible text-indigo-600 group-data-selected:visible">✓</span>
            </ComboboxOption>
          ))}
          {matches.length === 0 && <div className="px-3 py-1.5 text-sm text-slate-500">No matches</div>}
        </ComboboxOptions>
      </Combobox>

      {selected.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1">
          {selected.map((option) => (
            <li
              key={option.value}
              className="flex items-center gap-1 rounded-full bg-indigo-50 py-0.5 pr-1 pl-2.5 text-xs text-indigo-700"
            >
              {option.label}
              <button
                type="button"
                disabled={disabled}
                aria-label={`Remove ${option.label}`}
                className="rounded-full px-1 hover:bg-indigo-100"
                onClick={() => onChange(value.filter((item) => item !== option.value))}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && <p className={errorClass}>{error}</p>}
    </Field>
  )
}
