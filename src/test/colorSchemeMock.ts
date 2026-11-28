import { afterEach, vi } from 'vitest'

type Listener = (event: { matches: boolean }) => void

export interface ColorSchemeController {
  /** Cambia la preferencia del sistema y notifica a los oyentes. */
  setDark: (dark: boolean) => void
  /** Número de oyentes registrados (modernos y heredados). */
  listenerCount: () => number
}

interface Options {
  dark?: boolean
  /** `modern` usa addEventListener, `legacy` solo addListener, `absent` elimina matchMedia. */
  api?: 'modern' | 'legacy' | 'absent'
}

const original = window.matchMedia

/**
 * Sustituye `matchMedia('(prefers-color-scheme: dark)')` por una fuente controlable (design 14.11).
 * Se revierte sola después de cada prueba.
 */
export function colorSchemeMock({ dark = false, api = 'modern' }: Options = {}): ColorSchemeController {
  let matches = dark
  const listeners = new Set<Listener>()
  if (api === 'absent') {
    // @ts-expect-error se simula un navegador sin matchMedia
    window.matchMedia = undefined
    return { setDark: () => {}, listenerCount: () => 0 }
  }
  window.matchMedia = vi.fn((query: string): MediaQueryList => {
    const isDark = query.includes('prefers-color-scheme: dark')
    // matches es un getter: refleja el valor vigente en cada lectura (no se copia con spread).
    const list: Record<string, unknown> = { media: query, onchange: null, dispatchEvent: () => true }
    Object.defineProperty(list, 'matches', { get: () => (isDark ? matches : false), enumerable: true })
    if (api === 'legacy') {
      list.addListener = (listener: Listener) => listeners.add(listener)
      list.removeListener = (listener: Listener) => listeners.delete(listener)
    } else {
      list.addEventListener = (_type: string, listener: Listener) => listeners.add(listener)
      list.removeEventListener = (_type: string, listener: Listener) => listeners.delete(listener)
      list.addListener = () => {}
      list.removeListener = () => {}
    }
    return list as unknown as MediaQueryList
  }) as typeof window.matchMedia
  return {
    setDark: (next) => {
      matches = next
      listeners.forEach((listener) => listener({ matches: next }))
    },
    listenerCount: () => listeners.size,
  }
}

afterEach(() => {
  window.matchMedia = original
})
