/** Registro de idiomas (design 19.1). Es el único lugar donde se relaciona `Locale` con su etiqueta `Intl`. */
import type { Locale, LocaleInfo } from '@/types/i18n'

export const LOCALES = ['es', 'en', 'pt-BR'] as const satisfies readonly Locale[]
export const DEFAULT_LOCALE: Locale = 'es'
export const FALLBACK_LOCALE: Locale = 'es'

export const LOCALE_INFO: Readonly<Record<Locale, LocaleInfo>> = {
  es: { id: 'es', nativeName: 'Español', intlTag: 'es-CL' },
  en: { id: 'en', nativeName: 'English', intlTag: 'en-US' },
  'pt-BR': { id: 'pt-BR', nativeName: 'Português (Brasil)', intlTag: 'pt-BR' },
}

/** Lista ordenada para el selector de idioma. */
export const LOCALE_LIST: readonly LocaleInfo[] = LOCALES.map((id) => LOCALE_INFO[id])

/** Único validador de idiomas: acepta solo los tres valores exactos (Req 28.4). */
export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value)
}
