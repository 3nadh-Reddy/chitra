import clsx from 'clsx'

export const labelClass = 'mb-1 block text-sm font-medium text-slate-700'
export const errorClass = 'mt-1 text-sm text-red-600'
export const panelClass = 'z-20 rounded-lg border border-slate-200 bg-white shadow-lg [--anchor-gap:4px]'
export const optionClass =
  'group flex cursor-pointer items-center justify-between gap-2 rounded-md px-3 py-1.5 text-sm select-none data-focus:bg-indigo-50 data-selected:font-medium'

export function controlClass(error?: string) {
  return clsx(
    'flex w-full items-center justify-between gap-2 rounded-md border bg-white px-3 py-2 text-left text-sm shadow-xs',
    'focus:outline-2 focus:outline-offset-1 focus:outline-indigo-500',
    'disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400',
    error ? 'border-red-500' : 'border-slate-300',
  )
}
