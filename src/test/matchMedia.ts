import { afterEach, vi } from 'vitest'
type Listener = () => void
interface Controller {
  /** Cambia el ancho simulado y notifica a los oyentes `change` de las consultas afectadas. */
  setWidth: (width: number) => void
  setReducedMotion: (reduced: boolean) => void
}
const original = window.matchMedia
function evaluate(query: string, width: number, reducedMotion: boolean): boolean {
  if (query.includes('prefers-reduced-motion')) return reducedMotion
  const min = /\(min-width:\s*(\d+)px\)/.exec(query)
  if (min) return width >= Number(min[1])
  const max = /\(max-width:\s*(\d+)px\)/.exec(query)
  if (max) return width <= Number(max[1])
  return false
}
/**
 * Sustituye `window.matchMedia` por una versión que evalúa `min-width`, `max-width` y `prefers-reduced-motion`
 * (design 14.2). La instalación se revierte sola después de cada prueba.
 */
export function matchMediaMock(initialWidth: number, options: { reducedMotion?: boolean } = {}): Controller {
  let width = initialWidth
  let reducedMotion = options.reducedMotion ?? false
  const listeners = new Map<string, Set<Listener>>()
  window.matchMedia = vi.fn((query: string): MediaQueryList => {
    const set = listeners.get(query) ?? new Set<Listener>()
    listeners.set(query, set)
    return {
      get matches() {
        return evaluate(query, width, reducedMotion)
      },
      media: query,
      onchange: null,
      addEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => set.add(listener as Listener),
      removeEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => set.delete(listener as Listener),
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => true,
    }
  }) as typeof window.matchMedia
  const notify = () => listeners.forEach((set) => set.forEach((listener) => listener()))
  return {
    setWidth: (next) => {
      width = next
      notify()
    },
    setReducedMotion: (next) => {
      reducedMotion = next
      notify()
    },
  }
}
afterEach(() => {
  window.matchMedia = original
})
