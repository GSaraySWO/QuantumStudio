/**
 * Persistencia del idioma y respaldo sin almacenamiento (tarea 26.5, design 14.10; Req 24.3, 24.4, 24.8, 24.9,
 * 28.5, 28.7, 28.8; casos límite 15 y 16). Cada montaje usa `initializePreferences()` como al cargar la página.
 */
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RouterProvider } from 'react-router-dom'
import { AppProviders } from '@/app/AppProviders'
import { createTestRouter } from '@/app/router'
import { ROUTES } from '@/app/routes'
import { initializePreferences, resetPublishedSnapshot } from '@/preferences/initialPreferences'
import { createPreferencesStore, type PreferencesStore } from '@/preferences/preferencesStore'
import { LOCALE_STORAGE_KEY } from '@/preferences/constants'
import { createMockServices } from '@/services/registry'
import { matchMediaMock } from '@/test/matchMedia'
import { createMemoryStorage, createThrowingStorage, type MemoryStorage, type ThrowingMode } from '@/test/storageFakes'

/** Simula una carga de página: inicialización única, proveedores y router nuevos sobre el mismo almacenamiento. */
function load(store: PreferencesStore, route: string = ROUTES.home) {
  resetPublishedSnapshot()
  const snapshot = initializePreferences({ store })
  const router = createTestRouter([route])
  const view = render(
    <AppProviders services={createMockServices({ latencyMs: 0 })} preferencesStore={store} snapshot={snapshot}>
      <RouterProvider router={router} />
    </AppProviders>,
  )
  return { ...view, router }
}

const selector = () => within(screen.getByRole('banner')).getByRole('combobox')

describe('persistencia del idioma (tarea 26.5)', () => {
  beforeEach(() => matchMediaMock(1280))
  afterEach(() => resetPublishedSnapshot())

  it('un en guardado se restaura al recargar y lang, título y textos lo siguen', async () => {
    const storage = createMemoryStorage({ [LOCALE_STORAGE_KEY]: 'en' })
    load(createPreferencesStore(() => storage))
    expect(document.documentElement.lang).toBe('en')
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Quantum Studio')
    await waitFor(() => expect(document.title).toBe('Select a scenario · Quantum Studio'))
    expect(screen.getByRole('link', { name: /Start modernization/ })).toBeInTheDocument()
  })

  it.each([
    ['ausente', {}],
    ['desconocido', { [LOCALE_STORAGE_KEY]: 'fr' }],
    ['de otro tipo', { [LOCALE_STORAGE_KEY]: '{"locale":"en"}' }],
  ])('un valor %s da es sin errores', async (_name, initial) => {
    const storage = createMemoryStorage(initial)
    load(createPreferencesStore(() => storage))
    expect(document.documentElement.lang).toBe('es')
    expect(await screen.findByRole('link', { name: /Iniciar modernización/ })).toBeInTheDocument()
  })

  it.each<ThrowingMode>(['getter', 'getItem', 'setItem', 'quota', 'undefined'])(
    'con almacenamiento defectuoso (%s) la app monta, la elección funciona en la sesión y es vuelve al recargar',
    async (mode) => {
      const access = createThrowingStorage(mode)
      const user = userEvent.setup()
      const first = load(createPreferencesStore(access))
      await screen.findByRole('heading', { level: 1 })
      await user.selectOptions(selector(), 'pt-BR')
      expect(document.documentElement.lang).toBe('pt-BR')
      expect(screen.getByRole('link', { name: /Iniciar modernização/ })).toBeInTheDocument()
      first.unmount()
      // Recarga: un almacén nuevo sobre el mismo acceso defectuoso, sin memoria de la sesión anterior.
      load(createPreferencesStore(access))
      expect(document.documentElement.lang).toBe('es')
      expect(await screen.findByRole('link', { name: /Iniciar modernización/ })).toBeInTheDocument()
    },
  )

  it('al recargar se restaura el idioma y las pantallas protegidas siguen redirigiendo (Req 28.7)', async () => {
    const storage: MemoryStorage = createMemoryStorage()
    const user = userEvent.setup()
    const first = load(createPreferencesStore(() => storage))
    await screen.findByRole('heading', { level: 1 })
    await user.selectOptions(selector(), 'en')
    first.unmount()
    const second = load(createPreferencesStore(() => storage), ROUTES.modernization.assessment)
    await waitFor(() => expect(second.router.state.location.pathname).toBe(ROUTES.modernization.applications))
    expect(document.documentElement.lang).toBe('en')
    expect(await screen.findByText(/no application is selected/)).toBeInTheDocument()
  })

  it('volver al selector o reiniciar conserva el idioma (Req 28.8)', async () => {
    const storage = createMemoryStorage({ [LOCALE_STORAGE_KEY]: 'pt-BR' })
    const user = userEvent.setup()
    const { router } = load(createPreferencesStore(() => storage), ROUTES.modernization.applications)
    await screen.findByRole('table')
    await user.click(screen.getByRole('button', { name: 'Início' }))
    await waitFor(() => expect(router.state.location.pathname).toBe(ROUTES.home))
    expect(document.documentElement.lang).toBe('pt-BR')
    expect(storage.getItem(LOCALE_STORAGE_KEY)).toBe('pt-BR')
  })

  it('el idioma del navegador nunca fija el idioma inicial', async () => {
    const lang = vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('en-US')
    load(createPreferencesStore(() => createMemoryStorage()))
    expect(document.documentElement.lang).toBe('es')
    lang.mockRestore()
  })
})
