/**
 * Almacén de preferencias con `localStorage` protegido (design 18.3).
 * Es el único módulo que toca el almacenamiento del navegador (Req 28.1, 28.2).
 */
import { DEFAULT_LOCALE, isLocale } from '@/i18n/locales'
import type { Locale, ThemePreference, UserPreferences } from '@/types/i18n'
import { DEFAULT_THEME_PREFERENCE, LOCALE_STORAGE_KEY, THEME_STORAGE_KEY, isThemePreference } from './constants'

export interface PreferencesStore {
  /** Preferencias validadas. Cualquier valor ausente, inválido o ilegible produce el valor por defecto. */
  read(): UserPreferences
  /** Nunca lanza. */
  writeTheme(value: ThemePreference): void
  /** Nunca lanza. */
  writeLocale(value: Locale): void
  /** Punto de extensión de A20 (sincronización entre pestañas). El almacén por defecto devuelve una función vacía. */
  subscribe?(listener: (next: Partial<UserPreferences>) => void): () => void
}

/** Devuelve el `Storage` o `undefined`. Puede lanzar (por ejemplo `SecurityError`); el almacén lo protege. */
export type StorageAccess = () => Storage | undefined

const defaultAccess: StorageAccess = () => window.localStorage

export function createPreferencesStore(access: StorageAccess = defaultAccess): PreferencesStore {
  let theme: ThemePreference | undefined
  let locale: Locale | undefined

  function readKey(key: string): string | null {
    try {
      const storage = access()
      if (!storage) return null
      const value = storage.getItem(key)
      return typeof value === 'string' ? value : null
    } catch {
      return null
    }
  }

  function writeKey(key: string, value: string): void {
    try {
      access()?.setItem(key, value)
    } catch {
      // Bloqueado, lleno o deshabilitado: la elección se conserva en memoria durante la sesión (Req 28.5).
    }
  }

  return {
    read() {
      const storedTheme = readKey(THEME_STORAGE_KEY)
      const storedLocale = readKey(LOCALE_STORAGE_KEY)
      return {
        theme: theme ?? (isThemePreference(storedTheme) ? storedTheme : DEFAULT_THEME_PREFERENCE),
        locale: locale ?? (isLocale(storedLocale) ? storedLocale : DEFAULT_LOCALE),
      }
    },
    writeTheme(value) {
      if (!isThemePreference(value)) return
      theme = value
      writeKey(THEME_STORAGE_KEY, value)
    },
    writeLocale(value) {
      if (!isLocale(value)) return
      locale = value
      writeKey(LOCALE_STORAGE_KEY, value)
    },
    subscribe() {
      return () => {}
    },
  }
}
