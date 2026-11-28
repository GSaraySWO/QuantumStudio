/**
 * `render` y `renderHook` de Testing Library envueltos en los proveedores de idioma y tema (design 18.1).
 * Sustituye a `@testing-library/react` en las pruebas de componentes que usan `useT` o `useFormatters`.
 * El idioma por defecto es `es`; `setTestLocale` permite cambiarlo para las pruebas siguientes del archivo.
 */
import type { ReactElement, ReactNode } from 'react'
import {
  render as rtlRender,
  renderHook as rtlRenderHook,
  type RenderHookOptions,
  type RenderHookResult,
  type RenderOptions,
  type RenderResult,
} from '@testing-library/react'
import { LocaleProvider } from '@/app/providers/LocaleProvider'
import { ThemeProvider } from '@/app/providers/ThemeProvider'
import type { Locale } from '@/types/i18n'
import { createTestPreferences } from './preferencesFixtures'

export * from '@testing-library/react'

let currentLocale: Locale = 'es'

/** Idioma de los renders siguientes en el archivo de prueba actual. */
export function setTestLocale(locale: Locale): void {
  currentLocale = locale
}

afterEach(() => {
  currentLocale = 'es'
})

function makeWrapper(Inner?: (props: { children: ReactNode }) => ReactElement) {
  const prefs = createTestPreferences({ locale: currentLocale })
  return function PreferenceWrapper({ children }: { children: ReactNode }) {
    const content = Inner ? <Inner>{children}</Inner> : children
    return (
      <LocaleProvider initialLocale={prefs.snapshot.preferences.locale} store={prefs.store}>
        <ThemeProvider initialPreference="system" initialSystemPrefersDark={false} store={prefs.store}>
          {content}
        </ThemeProvider>
      </LocaleProvider>
    )
  }
}

export function render(ui: ReactElement, options: RenderOptions = {}): RenderResult {
  const Inner = options.wrapper as ((props: { children: ReactNode }) => ReactElement) | undefined
  return rtlRender(ui, { ...options, wrapper: makeWrapper(Inner) })
}

export function renderHook<Result, Props>(
  callback: (props: Props) => Result,
  options: RenderHookOptions<Props> = {},
): RenderHookResult<Result, Props> {
  const Inner = options.wrapper as ((props: { children: ReactNode }) => ReactElement) | undefined
  return rtlRenderHook(callback, { ...options, wrapper: makeWrapper(Inner) })
}
