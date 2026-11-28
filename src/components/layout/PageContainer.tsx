import type { ElementType, HTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

interface PageContainerProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType
  /** Ancho máximo del contenido. */
  size?: 'default' | 'narrow'
}

/** Contenedor de página con márgenes laterales responsivos. */
export function PageContainer({ as: Tag = 'div', size = 'default', className, ...props }: PageContainerProps) {
  return (
    <Tag
      className={cn('mx-auto w-full px-4 sm:px-6 lg:px-8', size === 'narrow' ? 'max-w-4xl' : 'max-w-6xl', className)}
      {...props}
    />
  )
}
