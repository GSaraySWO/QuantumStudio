import { createContext, useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { catalogs as defaultCatalogs } from '@/i18n/catalogs'
import { createFormatters, type Formatters } from '@/i18n/formatters'
import { LOCALE_INFO, LOCALE_LIST, isLocale } from '@/i18n/locales'
import { onMissingTranslation } from '@/i18n/missing'
import { createTranslator, type Catalogs, type TFunction } from '@/i18n/translator'
import type { PreferencesStore } from '@/preferences/preferencesStore'
import type { Locale, LocaleInfo } from '@/types/i18n'

export interface LocaleContextValue {
  locale: Locale
  setLocale: (next: Locale) => void
  locales: readonly LocaleInfo[]
  info: LocaleInfo
  /** Traductor memoizado del idioma activo. Su identidad cambia solo cuando cambia el idioma. */
  t: TFunction
  /** Formateadores memoizados del idioma activo (design 21.2). */
  formatters: Formatters
}

export const LocaleContext = createContext<LocaleContextValue | null>(null)

interface LocaleProviderProps {
  /** Idioma inicial, tomado de la instantánea de `initializePreferences()`. */
  initialLocale: Locale
  store: PreferencesStore
  /** Diccionarios. Solo las pruebas los reemplazan. */
  catalogs?: Catalogs
  children: ReactNode
}

/**
 * Dueño del idioma activo después de la inicialización (design 18.1). Mantiene `<html lang>` y persiste
 * a través del almacén. No lee el almacenamiento directamente.
 */
export function LocaleProvider({ initialLocale, store, catalogs = defaultCatalogs as unknown as Catalogs, children }: LocaleProviderProps) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale)

  const setLocale = useCallback(
    (next: Locale) => {
      if (!isLocale(next)) return
      setLocaleState(next)
      store.writeLocale(next)
    },
    [store],
  )

  useLayoutEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  const formatters = useMemo(() => createFormatters(locale), [locale])
  const t = useMemo(
    () => createTranslator(catalogs, locale, { onMissing: onMissingTranslation, formatters }),
    [catalogs, locale, formatters],
  )

  const value = useMemo<LocaleContextValue>(
    () => ({ locale, setLocale, locales: LOCALE_LIST, info: LOCALE_INFO[locale], t, formatters }),
    [locale, setLocale, t, formatters],
  )
  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>
}
