import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, type LucideIcon } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/utils/cn'

export type ScenarioTone = 'primary' | 'ai'

interface ScenarioCardProps {
  title: string
  description: string
  actionLabel: string
  to: string
  icon: LucideIcon
  tone: ScenarioTone
  badges?: readonly { id: string; label: string; variant: 'ai' | 'cyan' | 'info' }[]
  lang?: string
  /** Se llama al activar el enlace, antes de navegar (por ejemplo, para reiniciar el flujo). */
  onActivate?: () => void
  children?: ReactNode
}

const TONE_STYLES: Record<ScenarioTone, { icon: string; bar: string; button: 'default' | 'ai' }> = {
  primary: { icon: 'bg-primary-soft text-primary', bar: 'from-primary to-accent-cyan', button: 'default' },
  ai: { icon: 'bg-accent-ai-soft text-accent-ai', bar: 'from-accent-ai to-primary', button: 'ai' },
}

/** Tarjeta de selección de escenario. El enlace de acción es el único control interactivo. */
export function ScenarioCard({ title, description, actionLabel, to, icon: Icon, tone, badges, lang, onActivate, children }: ScenarioCardProps) {
  const styles = TONE_STYLES[tone]
  return (
    <Card
      lang={lang}
      className="group relative flex h-full w-full flex-col overflow-hidden transition-shadow duration-200 hover:shadow-raised focus-within:shadow-raised"
    >
      <div className={cn('h-1.5 w-full bg-gradient-to-r', styles.bar)} aria-hidden="true" />
      <CardHeader className="gap-3 md:gap-4">
        <div className="flex items-start justify-between gap-3">
          <span className={cn('flex size-12 items-center justify-center rounded-xl', styles.icon)}>
            <Icon className="size-6" aria-hidden="true" />
          </span>
          <div className="flex flex-wrap justify-end gap-1.5">
            {badges?.map((b) => (
              <Badge key={b.id} variant={b.variant}>
                {b.label}
              </Badge>
            ))}
          </div>
        </div>
        <CardTitle className="text-xl md:text-2xl">{title}</CardTitle>
        <CardDescription className="text-base">{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">{children}</CardContent>
      <CardFooter>
        <Link to={to} onClick={onActivate} className={cn(buttonVariants({ variant: styles.button, size: 'lg' }), 'w-full')}>
          {actionLabel}
          <ArrowRight className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </CardFooter>
    </Card>
  )
}

