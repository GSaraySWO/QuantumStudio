import { useId, type ReactNode } from 'react'
import { CircleAlert } from 'lucide-react'
import { Label } from '@/components/ui/label'
import { useT } from '@/hooks/useT'
import { cn } from '@/utils/cn'
import { CharCounter } from './CharCounter'
/** Atributos que `Field` entrega al control para enlazar etiqueta, ayuda y error. */
export interface FieldControlProps {
  id: string
  'aria-describedby': string | undefined
  'aria-invalid': true | undefined
  'aria-required': true | undefined
}
export interface FieldProps {
  label: string
  /** Ayuda persistente bajo el control. */
  hint?: string
  /** Mensaje de error. Cuando existe, el control queda `aria-invalid`. */
  error?: string
  required?: boolean
  /** Muestra el contador de caracteres con anuncio cortés. */
  counter?: { current: number; max: number }
  className?: string
  children: (controlProps: FieldControlProps) => ReactNode
}
/**
 * Contenedor de un campo de formulario: etiqueta asociada, ayuda, error y contador (Req 8.15, 8.17).
 * El control se renderiza con una función para recibir los atributos ARIA ya enlazados.
 */
export function Field({ label, hint, error, required, counter, className, children }: FieldProps) {
  const t = useT()
  const uid = useId()
  const id = `field-${uid}`
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined
  return (
    <div className={cn('space-y-1.5', className)}>
      <Label htmlFor={id} className="inline-flex items-baseline gap-1 text-sm font-medium">
        {label}
        {required ? (
          <>
            <span aria-hidden="true" className="text-destructive">
              *
            </span>
            <span className="sr-only"> ({t('common.form.requiredMarker')})</span>
          </>
        ) : null}
      </Label>
      {children({
        id,
        'aria-describedby': describedBy,
        'aria-invalid': error ? true : undefined,
        'aria-required': required ? true : undefined,
      })}
      {hint ? (
        <p id={hintId} className="text-sm text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="flex items-start gap-1.5 text-sm font-medium text-destructive">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}
      {counter ? <CharCounter current={counter.current} max={counter.max} /> : null}
    </div>
  )
}
