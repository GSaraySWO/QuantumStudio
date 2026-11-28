/** Constantes y validadores de preferencias (design 18.3, 23.1). Solo estas dos claves se guardan (Req 28.1). */
import type { ThemePreference } from '@/types/i18n'

export const THEME_PREFERENCES = ['light', 'dark', 'system'] as const satisfies readonly ThemePreference[]
export const DEFAULT_THEME_PREFERENCE: ThemePreference = 'system'

export const THEME_STORAGE_KEY = 'quantum-studio.theme'
export const LOCALE_STORAGE_KEY = 'quantum-studio.locale'

/** Valida un valor leído del almacenamiento o recibido de la interfaz. */
export function isThemePreference(value: unknown): value is ThemePreference {
  return typeof value === 'string' && (THEME_PREFERENCES as readonly string[]).includes(value)
}
