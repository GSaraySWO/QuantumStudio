import { useState } from 'react'
import { RouterProvider } from 'react-router-dom'
import { createMockServices } from '@/services/registry'
import type { Services } from '@/services/contracts'
import { AppProviders } from './AppProviders'
import { parseDemoConfig } from './demoConfig'
import { createAppRouter } from './router'

import type { PreferencesSnapshot } from '@/preferences/initialPreferences'
import type { PreferencesStore } from '@/preferences/preferencesStore'

interface AppProps {
  /** Almacén e instantánea de preferencias creados en main.tsx. Por defecto, los de localStorage. */
  preferencesStore?: PreferencesStore
  snapshot?: PreferencesSnapshot
  /** Servicios inyectados (pruebas o una futura implementación real). Por defecto, los mocks con la configuración de la URL. */
  services?: Services
}

const createDefaultServices = (): Services => createMockServices(parseDemoConfig(window.location.search))

/** Componente raíz: proveedores globales y router. */
export default function App({ services, preferencesStore, snapshot }: AppProps) {
  const [resolvedServices] = useState(() => services ?? createDefaultServices())
  const [router] = useState(createAppRouter)
  return (
    <AppProviders services={resolvedServices} preferencesStore={preferencesStore} snapshot={snapshot}>
      <RouterProvider router={router} />
    </AppProviders>
  )
}
