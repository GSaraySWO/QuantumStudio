import { act, render } from '@testing-library/react'
import { useEffect } from 'react'
import { RouterProvider } from 'react-router-dom'
import { AppProviders } from '@/app/AppProviders'
import { createTestRouter } from '@/app/router'
import { useLocale } from '@/hooks/useLocale'
import { useTheme } from '@/hooks/useTheme'
import type { Catalogs } from '@/i18n/translator'
import type { PreferencesStore } from '@/preferences/preferencesStore'
import type { Services } from '@/services/contracts'
import { createMockServices } from '@/services/registry'
import type { Locale, ThemePreference } from '@/types/i18n'
import { createTestPreferences } from './preferencesFixtures'

interface RenderAppOptions {
  /** Servicios a inyectar. Por defecto, los mocks sin latencia. */
  services?: Services
  locale?: Locale
  theme?: ThemePreference
  systemPrefersDark?: boolean
  /** Almacén de preferencias inyectado (por defecto, uno en memoria). */
  preferencesStore?: PreferencesStore
  /** Diccionarios alternativos para observar el cambio de idioma en pruebas. */
  catalogs?: Catalogs
}

interface PreferenceHandles {
  setLocale: (locale: Locale) => void
  setTheme: (preference: ThemePreference) => void
}

/** Expone `setLocale` y `setPreference` a la prueba, como lo harían los selectores. */
function PreferenceHandle({ onReady }: { onReady: (handles: PreferenceHandles) => void }) {
  const { setLocale } = useLocale()
  const { setPreference } = useTheme()
  useEffect(() => onReady({ setLocale, setTheme: setPreference }), [onReady, setLocale, setPreference])
  return null
}

/** Renderiza la aplicación con la tabla de rutas real, los proveedores globales y un router en memoria. */
export function renderApp(
  route = '/',
  { services, locale, theme, systemPrefersDark, preferencesStore, catalogs }: RenderAppOptions = {},
) {
  const router = createTestRouter([route])
  const resolved = services ?? createMockServices({ latencyMs: 0 })
  const prefs = createTestPreferences({ locale, theme, systemPrefersDark, store: preferencesStore })
  let handles: PreferenceHandles = { setLocale: () => {}, setTheme: () => {} }
  const onReady = (next: PreferenceHandles) => {
    handles = next
  }
  const view = render(
    <AppProviders services={resolved} preferencesStore={prefs.store} snapshot={prefs.snapshot} catalogs={catalogs}>
      <PreferenceHandle onReady={onReady} />
      <RouterProvider router={router} />
    </AppProviders>,
  )
  return {
    router,
    services: resolved,
    preferences: prefs,
    /** Cambia el idioma como lo haría el selector, dentro de `act`. */
    switchLocale: (next: Locale) => act(() => handles.setLocale(next)),
    switchTheme: (next: ThemePreference) => act(() => handles.setTheme(next)),
    ...view,
  }
}
