import { Popover, PopoverButton, PopoverPanel } from '@headlessui/react'
import { format } from 'date-fns'
import { useId } from 'react'
import { DayPicker, type Matcher } from 'react-day-picker'
import { controlClass, errorClass, labelClass, panelClass } from './styles'
import type { ControlProps } from './types'

interface DatePickerProps extends ControlProps {
  value: Date | undefined
  onChange: (value: Date | undefined) => void
  /** Dates that cannot be picked, e.g. { after: new Date() }. */
  disabledDays?: Matcher | Matcher[]
}

// The month/year dropdowns otherwise stop at the current year; contract dates run well past it.
const firstMonth = new Date(2015, 0)
const lastMonth = new Date(new Date().getFullYear() + 10, 11)

export function DatePicker({
  label,
  error,
  disabled,
  placeholder = 'Pick a date',
  value,
  onChange,
  disabledDays,
}: DatePickerProps) {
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
          <span id={`${id}-value`} className={value ? undefined : 'text-slate-400'}>
            {value ? format(value, 'dd MMM yyyy') : placeholder}
          </span>
          <span aria-hidden>📅</span>
        </PopoverButton>
        <PopoverPanel anchor="bottom start" className={`${panelClass} p-3`}>
          {({ close }) => (
            <DayPicker
              mode="single"
              captionLayout="dropdown"
              startMonth={firstMonth}
              endMonth={lastMonth}
              autoFocus
              defaultMonth={value}
              selected={value}
              disabled={disabledDays}
              onSelect={(date) => {
                onChange(date)
                close()
              }}
            />
          )}
        </PopoverPanel>
      </Popover>
      {error && <p className={errorClass}>{error}</p>}
    </div>
  )
}
