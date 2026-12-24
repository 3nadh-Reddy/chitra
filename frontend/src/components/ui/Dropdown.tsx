import { Field, Label, Listbox, ListboxButton, ListboxOption, ListboxOptions } from '@headlessui/react'
import { controlClass, errorClass, labelClass, optionClass, panelClass } from './styles'
import type { ControlProps, Option } from './types'

interface DropdownProps<V extends string | number> extends ControlProps {
  options: Option<V>[]
  value: V | null
  onChange: (value: V) => void
}

export function Dropdown<V extends string | number>({
  label,
  error,
  disabled,
  placeholder = 'Select…',
  options,
  value,
  onChange,
}: DropdownProps<V>) {
  const selected = options.find((option) => option.value === value)

  return (
    <Field disabled={disabled}>
      <Label className={labelClass}>{label}</Label>
      <Listbox value={value} onChange={(next) => next !== null && onChange(next)}>
        <ListboxButton className={controlClass(error)}>
          <span className={selected ? undefined : 'text-slate-400'}>{selected?.label ?? placeholder}</span>
          <span aria-hidden className="text-slate-400">▾</span>
        </ListboxButton>
        <ListboxOptions anchor="bottom start" className={`${panelClass} w-(--button-width) p-1`}>
          {options.map((option) => (
            <ListboxOption key={option.value} value={option.value} className={optionClass}>
              {option.label}
              <span aria-hidden className="invisible text-indigo-600 group-data-selected:visible">✓</span>
            </ListboxOption>
          ))}
        </ListboxOptions>
      </Listbox>
      {error && <p className={errorClass}>{error}</p>}
    </Field>
  )
}
