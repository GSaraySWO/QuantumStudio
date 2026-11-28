/**
 * Gestión de textos faltantes (design 19.6). En desarrollo avisa una vez por clave, en producción no hace nada
 * y en las pruebas se sustituye por un manejador que lanza (`src/test/setup.ts`).
 */
import type { Locale } from '@/types/i18n'

export type MissingHandler = (key: string, locale: Locale) => void

const reported = new Set<string>()

const defaultHandler: MissingHandler = (key, locale) => {
  if (!import.meta.env.DEV) return
  const id = `${locale}:${key}`
  if (reported.has(id)) return
  reported.add(id)
  console.warn(`[i18n] Falta la traducción "${key}" en ${locale}. Se usa el texto en es.`)
}

let handler: MissingHandler = defaultHandler

export function setMissingTranslationHandler(next: MissingHandler | null): void {
  handler = next ?? defaultHandler
}

export const onMissingTranslation: MissingHandler = (key, locale) => handler(key, locale)
