export interface Option<V extends string | number = string> {
  value: V
  label: string
}

/** Props shared by the form controls. */
export interface ControlProps {
  label: string
  /** Keep the label for screen readers only. */
  hideLabel?: boolean
  error?: string
  disabled?: boolean
  placeholder?: string
}
