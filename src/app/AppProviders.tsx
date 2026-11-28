import { useState, type ReactNode } from 'react'
import { bootstrapPreferences } from '@/app/providers/bootstrapPreferences'
import { LiveAnnouncerProvider } from '@/app/providers/LiveAnnouncerProvider'
import { LocaleProvider } from '@/app/providers/LocaleProvider'
import { PreferenceAnnouncer } from '@/app/providers/PreferenceAnnouncer'
import { ServicesProvider } from '@/app/providers/ServicesProvider'
import { ThemeProvider } from '@/app/providers/ThemeProvider'
import type { Catalogs } from '@/i18n/translator'
import type { PreferencesSnapshot } from '@/preferences/initialPreferences'
import { createPreferencesStore, type PreferencesStore } from '@/preferences/preferencesStore'
import type { Services } from '@/services/contracts'
import { StudioStateProvider } from '@/state'

interface AppProvidersProps {
  services: Services
  /** Almacén de preferencias. Por defecto, el de `localStorage`. */
  preferencesStore?: PreferencesStore
  /** Instantánea inicial. Por defecto, la publicada por `initializePreferences()`. */
  snapshot?: PreferencesSnapshot
  /** Solo pruebas: diccionarios alternativos (por ejemplo, con prefijos para ver el cambio de idioma). */
  catalogs?: Catalogs
  children: ReactNode
}

/**
 * Composición de proveedores globales (design 18.1): idioma, tema, región viva, servicios y estado en memoria.
 * El router va dentro, de modo que `errorElement` y las guardas heredan idioma y tema.
 */
export function AppProviders({ services, preferencesStore, snapshot, catalogs, children }: AppProvidersProps) {
  const [store] = useState(() => preferencesStore ?? createPreferencesStore())
  const [initial] = useState(() => snapshot ?? bootstrapPreferences({ store }))
  return (
    <LocaleProvider initialLocale={initial.preferences.locale} store={store} catalogs={catalogs}>
      <ThemeProvider
        initialPreference={initial.preferences.theme}
        initialSystemPrefersDark={initial.systemPrefersDark}
        store={store}
      >
        <LiveAnnouncerProvider>
          <ServicesProvider services={services}>
            <StudioStateProvider>
              <PreferenceAnnouncer />
              {children}
            </StudioStateProvider>
          </ServicesProvider>
        </LiveAnnouncerProvider>
      </ThemeProvider>
    </LocaleProvider>
  )
}
