import type { Formatters } from '@/i18n/formatters'
import { useLocale } from './useLocale'

/** Formateadores del idioma activo. Cambian en el mismo render que el idioma (design 18.2, 21.2). */
export function useFormatters(): Formatters {
  return useLocale().formatters
}
