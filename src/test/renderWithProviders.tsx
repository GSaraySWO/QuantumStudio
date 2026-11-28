import type { ReactElement, ReactNode } from 'react'
import { render, type RenderResult } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { LiveAnnouncerProvider } from '@/app/providers/LiveAnnouncerProvider'
import { LocaleProvider } from '@/app/providers/LocaleProvider'
import { ServicesProvider } from '@/app/providers/ServicesProvider'
import { ThemeProvider } from '@/app/providers/ThemeProvider'
import type { PreferencesStore } from '@/preferences/preferencesStore'
import type { Services } from '@/services/contracts'
import type { Locale, ThemePreference } from '@/types/i18n'
import { createTestPreferences } from './preferencesFixtures'

interface Options {
  /** Ruta inicial del `MemoryRouter`. Si es `undefined` no se envuelve en un router. */
  route?: string
  services?: Services
  /** Idioma y tema iniciales (por defecto `es` y `system`). */
  locale?: Locale
  theme?: ThemePreference
  systemPrefersDark?: boolean
  /** Almacén de preferencias inyectado (por defecto, uno en memoria). */
  preferencesStore?: PreferencesStore
}

/** Renderiza un componente dentro de los proveedores compartidos (idioma, tema, anunciador, servicios opcionales y router opcional). */
export function renderWithProviders(
  ui: ReactElement,
  { route, services, locale, theme, systemPrefersDark, preferencesStore }: Options = {},
): RenderResult {
  const prefs = createTestPreferences({ locale, theme, systemPrefersDark, store: preferencesStore })
  function Wrapper({ children }: { children: ReactNode }) {
    let tree = <LiveAnnouncerProvider>{children}</LiveAnnouncerProvider>
    if (services) tree = <ServicesProvider services={services}>{tree}</ServicesProvider>
    if (route !== undefined) tree = <MemoryRouter initialEntries={[route]}>{tree}</MemoryRouter>
    return (
      <LocaleProvider initialLocale={prefs.snapshot.preferences.locale} store={prefs.store}>
        <ThemeProvider
          initialPreference={prefs.snapshot.preferences.theme}
          initialSystemPrefersDark={prefs.snapshot.systemPrefersDark}
          store={prefs.store}
        >
          {tree}
        </ThemeProvider>
      </LocaleProvider>
    )
  }
  return render(ui, { wrapper: Wrapper })
}
