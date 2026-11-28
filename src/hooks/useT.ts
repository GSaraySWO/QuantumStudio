import type { TFunction } from '@/i18n/translator'
import { useLocale } from './useLocale'

/** Traductor del idioma activo. Su identidad cambia solo cuando cambia el idioma (design 18.2). */
export function useT(): TFunction {
  return useLocale().t
}
