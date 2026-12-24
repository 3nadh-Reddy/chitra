import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react'
import { format } from 'date-fns'
import { useId } from 'react'
import { DayPicker, type DateRange } from 'react-day-picker'
import { Button } from './Button'
import { controlClass, errorClass, labelClass, panelClass } from './styles'
import type { ControlProps } from './types'

export type { DateRange }

interface DateRangePickerProps extends ControlProps {
  value: DateRange | undefined
  onChange: (value: DateRange | undefined) => void
}

function describe(range: DateRange | undefined) {
  if (!range?.from) return undefined
  const from = format(range.from, 'dd MMM yyyy')
  return range.to ? `${from} – ${format(range.to, 'dd MMM yyyy')}` : `${from} – …`
}

export function DateRangePicker({
  label,
  error,
  disabled,
  placeholder = 'Pick a date range',
  value,
  onChange,
}: DateRangePickerProps) {
  const text = describe(value)

  const id = useId()

  return (
    <div>
      <label id={`${id}-label`} htmlFor={id} className={labelClass}>
        {label}
      </label>
      <Popover>
        <PopoverButton
          id={id}
          disabled={disabled}
          aria-labelledby={`${id}-label ${id}-value`}
          className={controlClass(error)}
        >
          <span id={`${id}-value`} className={text ? undefined : 'text-slate-400'}>{text ?? placeholder}</span>
          <span aria-hidden>📅</span>
        </PopoverButton>
        <PopoverPanel anchor="bottom start" className={`${panelClass} p-3`}>
          <DayPicker mode="range" autoFocus defaultMonth={value?.from} selected={value} onSelect={onChange} />
          <div className="flex justify-end">
            <Button variant="ghost" size="sm" onClick={() => onChange(undefined)}>
              Clear
            </Button>
          </div>
        </PopoverPanel>
      </Popover>
      {error && <p className={errorClass}>{error}</p>}
    </div>
  )
}
