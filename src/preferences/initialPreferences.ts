/**
 * Única inicialización de preferencias (design 23.3). Lee idioma y tema guardados, resuelve `system`,
 * aplica `lang` y el tema al `<html>` y publica una instantánea inmutable. No depende de React.
 */
import { DEFAULT_LOCALE } from '@/i18n/locales'
import type { ResolvedTheme, UserPreferences } from '@/types/i18n'
import { createPreferencesStore, type PreferencesStore } from './preferencesStore'
import { applyThemeToDocument, readSystemPrefersDark, resolveTheme } from './theme'

export interface PreferencesSnapshot {
  readonly preferences: Readonly<UserPreferences>
  readonly resolvedTheme: ResolvedTheme
  readonly systemPrefersDark: boolean
}

/**
 * La instantánea se publica en `globalThis` con un símbolo del registro global, porque el script de
 * pre-pintado y la aplicación son bundles distintos y deben compartir un único resultado.
 */
const HOLDER_KEY = Symbol.for('quantum-studio.preferences.snapshot')
type Holder = { [HOLDER_KEY]?: PreferencesSnapshot }

export function getPublishedSnapshot(): PreferencesSnapshot | undefined {
  return (globalThis as Holder)[HOLDER_KEY]
}

/** Solo para pruebas: olvida la instantánea publicada. */
export function resetPublishedSnapshot(): void {
  delete (globalThis as Holder)[HOLDER_KEY]
}

export interface InitializeOptions {
  store?: PreferencesStore
}

export function initializePreferences({ store }: InitializeOptions = {}): PreferencesSnapshot {
  const existing = getPublishedSnapshot()
  if (existing) return existing
  const preferences = (store ?? createPreferencesStore()).read()
  const systemPrefersDark = readSystemPrefersDark()
  const resolvedTheme = resolveTheme(preferences.theme, systemPrefersDark)
  applyThemeToDocument(resolvedTheme)
  document.documentElement.lang = preferences.locale || DEFAULT_LOCALE
  const snapshot: PreferencesSnapshot = Object.freeze({
    preferences: Object.freeze({ ...preferences }),
    resolvedTheme,
    systemPrefersDark,
  })
  ;(globalThis as Holder)[HOLDER_KEY] = snapshot
  return snapshot
}
