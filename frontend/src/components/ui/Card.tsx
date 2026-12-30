import clsx from 'clsx'
import { useId, type ReactNode } from 'react'
import { Icon, type IconName } from './Icon'

interface CardProps {
  title?: string
  icon?: IconName
  /** Rendered at the right of the header. */
  action?: ReactNode
  className?: string
  children: ReactNode
}

export function Card({ title, icon, action, className, children }: CardProps) {
  const headingId = useId()

  return (
    <section
      aria-labelledby={title ? headingId : undefined}
      className={clsx('min-w-0 rounded-2xl border border-white/70 bg-cream-50 p-4 shadow-card', className)}
    >
      {title && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 id={headingId} className="flex items-center gap-2 font-bold">
            {icon && <Icon name={icon} className="size-5 text-navy-600" />}
            {title}
          </h2>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}
