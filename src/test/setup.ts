import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import * as axeMatchers from 'vitest-axe/matchers'
import { afterEach, expect, vi } from 'vitest'
import { setMissingTranslationHandler } from '@/i18n/missing'
import { templateDemoFetch } from './templateDemoFetch'

globalThis.fetch = templateDemoFetch

expect.extend(axeMatchers)
// Un texto faltante es un defecto: en las pruebas se lanza en lugar de usar el respaldo (design 19.6).
setMissingTranslationHandler((key, locale) => {
  throw new Error(`Falta la traducción "${key}" en ${locale}`)
})
// Las rutas se cargan de forma perezosa; con la suite completa en paralelo el primer import() puede tardar más de 1 s.
configure({ asyncUtilTimeout: 5000 })

afterEach(() => {
  cleanup()
})

// jsdom no implementa matchMedia.
if (!window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string): MediaQueryList => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }),
  })
}

// jsdom no implementa URL.createObjectURL ni revokeObjectURL.
URL.createObjectURL = vi.fn(() => 'blob:mock-url')
URL.revokeObjectURL = vi.fn()

// Radix usa estas APIs, ausentes en jsdom.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub
Element.prototype.scrollIntoView ??= () => {}
Element.prototype.hasPointerCapture ??= () => false
Element.prototype.releasePointerCapture ??= () => {}

