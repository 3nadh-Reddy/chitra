import { Field, Input, Label } from '@headlessui/react'
import type { InputHTMLAttributes } from 'react'
import { controlClass, errorClass, labelClass } from './styles'

interface TextInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> {
  label: string
  error?: string
}

export function TextInput({ label, error, disabled, ...props }: TextInputProps) {
  return (
    <Field disabled={disabled}>
      <Label className={labelClass}>{label}</Label>
      <Input className={controlClass(error)} invalid={Boolean(error)} {...props} />
      {error && <p className={errorClass}>{error}</p>}
    </Field>
  )
}
