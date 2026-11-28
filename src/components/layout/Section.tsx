import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface SectionProps {
  title?: string
  description?: ReactNode
  children: ReactNode
  className?: string
  'aria-label'?: string
}

/** Sección con ritmo vertical consistente y encabezado opcional (h2). */
export function Section({ title, description, children, className, ...rest }: SectionProps) {
  return (
    <section className={cn('space-y-4 md:space-y-6', className)} aria-label={title ? undefined : rest['aria-label']}>
      {title ? (
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight md:text-2xl">{title}</h2>
          {description ? <p className="text-muted-foreground">{description}</p> : null}
        </div>
      ) : null}
      {children}
    </section>
  )
}
