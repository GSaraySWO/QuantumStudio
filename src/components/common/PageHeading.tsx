import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface PageHeadingProps {
  title: string
  description?: ReactNode
  className?: string
}

/** Renderiza el `h1` de la pantalla. Recibe el foco al cambiar de ruta. */
export function PageHeading({ title, description, className }: PageHeadingProps) {
  return (
    <div className={cn('mb-6 space-y-2 md:mb-8', className)}>
      <h1 tabIndex={-1} className="text-2xl font-bold md:text-3xl">
        {title}
      </h1>
      {description ? <p className="max-w-3xl text-muted-foreground">{description}</p> : null}
    </div>
  )
}
