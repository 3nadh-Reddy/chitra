export interface Option<V extends string | number = string> {
  value: V
  label: string
}

/** Props shared by the form controls. */
export interface ControlProps {
  label: string
  error?: string
  disabled?: boolean
  placeholder?: string
}
