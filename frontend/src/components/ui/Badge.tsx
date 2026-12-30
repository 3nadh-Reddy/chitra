import clsx from 'clsx'
import type { ReactNode } from 'react'

const tones = {
  success: 'bg-green-100 text-green-800',
  warning: 'bg-brand-100 text-brand-700',
  danger: 'bg-red-100 text-red-700',
  info: 'bg-blue-100 text-blue-800',
  neutral: 'bg-navy-100 text-navy-700',
}

export type BadgeTone = keyof typeof tones

export function Badge({ tone = 'neutral', children }: { tone?: BadgeTone; children: ReactNode }) {
  return (
    <span className={clsx('inline-block rounded-md px-2.5 py-0.5 text-xs font-semibold', tones[tone])}>{children}</span>
  )
}
