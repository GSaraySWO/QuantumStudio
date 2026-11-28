/**
 * Hace disponibles para React las preferencias iniciales (design 18.4, 23.3).
 * Devuelve la instantánea publicada por el script de pre-pintado o, si no existe, llama una vez a
 * `initializePreferences()`. No resuelve el tema, no accede al almacenamiento y no toca el DOM.
 */
import {
  getPublishedSnapshot,
  initializePreferences,
  type InitializeOptions,
  type PreferencesSnapshot,
} from '@/preferences/initialPreferences'

export function bootstrapPreferences(options?: InitializeOptions): PreferencesSnapshot {
  return getPublishedSnapshot() ?? initializePreferences(options)
}
