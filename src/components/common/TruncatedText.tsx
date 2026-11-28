import { cn } from '@/utils/cn'
interface TruncatedTextProps {
  text: string
  /**
   * `wrap` rompe líneas largas. `truncate` recorta con puntos suspensivos en una línea y mantiene
   * el texto completo en el DOM (lectores de pantalla) y en `title` (puntero).
   */
  mode?: 'wrap' | 'truncate'
  className?: string
}
export function TruncatedText({ text, mode = 'wrap', className }: TruncatedTextProps) {
  return (
    <span
      title={mode === 'truncate' ? text : undefined}
      className={cn('block min-w-0 max-w-full', mode === 'truncate' ? 'truncate' : 'whitespace-normal break-words [overflow-wrap:anywhere]', className)}
    >
      {text}
    </span>
  )
}
