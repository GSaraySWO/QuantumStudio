import { createPreferencesStore, type PreferencesStore } from '@/preferences/preferencesStore'
import type { PreferencesSnapshot } from '@/preferences/initialPreferences'
import { resolveTheme } from '@/preferences/theme'
import type { Locale, ThemePreference } from '@/types/i18n'
import { createMemoryStorage, type MemoryStorage } from './storageFakes'

export interface TestPreferencesOptions {
  locale?: Locale
  theme?: ThemePreference
  systemPrefersDark?: boolean
  /** Almacén inyectado. Por defecto, un `Storage` en memoria vacío. */
  store?: PreferencesStore
  storage?: MemoryStorage
}

export interface TestPreferences {
  store: PreferencesStore
  storage: MemoryStorage
  snapshot: PreferencesSnapshot
}

/** Crea almacén e instantánea herméticos para pruebas, sin tocar `localStorage` ni el DOM. */
export function createTestPreferences(options: TestPreferencesOptions = {}): TestPreferences {
  const { locale = 'es', theme = 'system', systemPrefersDark = false } = options
  const storage = options.storage ?? createMemoryStorage()
  const store = options.store ?? createPreferencesStore(() => storage)
  const snapshot: PreferencesSnapshot = Object.freeze({
    preferences: Object.freeze({ locale, theme }),
    resolvedTheme: resolveTheme(theme, systemPrefersDark),
    systemPrefersDark,
  })
  return { store, storage, snapshot }
}
