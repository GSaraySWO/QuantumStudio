import type { ReactNode } from 'react'
import { Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/utils/cn'

interface HeroProps {
  /** Texto breve sobre el título. */
  eyebrow?: string
  title: string
  subtitle: string
  /** Código de idioma si difiere del documento. */
  lang?: string
  children?: ReactNode
  className?: string
}

/** Encabezado principal de la pantalla de entrada. Renderiza el único h1. */
export function Hero({ eyebrow, title, subtitle, lang, children, className }: HeroProps) {
  return (
    <div lang={lang} className={cn('space-y-4 text-center md:space-y-5', className)}>
      {eyebrow ? (
        <Badge variant="ai" className="mx-auto w-fit">
          <Sparkles className="size-3.5" aria-hidden="true" />
          {eyebrow}
        </Badge>
      ) : null}
      <h1
        tabIndex={-1}
        className="text-balance text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl"
      >
        {title}
      </h1>
      <p className="mx-auto max-w-2xl text-balance text-base text-muted-foreground sm:text-lg">{subtitle}</p>
      {children}
    </div>
  )
}
