/**
 * Pantallas sobre diccionarios (tareas 24.1 a 24.7). Con catálogos de prueba en los que `en` y `pt-BR` llevan un
 * prefijo, se comprueba que el texto cambia de idioma sin remontar y que los datos de la persona usuaria no cambian.
 */
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { ROUTES } from '@/app/routes'
import { CharCounter } from '@/components/form/CharCounter'
import { catalogSearchStrategy, type CatalogSearchStrategy } from '@/features/modernization/hooks/catalogSearchStrategy'
import { useLegacyCatalog } from '@/features/modernization/hooks/useLegacyCatalog'
import { LocaleProvider } from '@/app/providers/LocaleProvider'
import { ServicesProvider } from '@/app/providers/ServicesProvider'
import { createMockServices } from '@/services/registry'
import { StudioStateProvider } from '@/state'
import { matchMediaMock } from '@/test/matchMedia'
import { createTestPreferences } from '@/test/preferencesFixtures'
import { pseudoCatalogs } from '@/test/pseudoCatalogs'
import { renderApp } from '@/test/renderWithRouter'
import { tFor } from '@/test/localeFixtures'
import ErrorScreen from '@/pages/ErrorScreen'
import { renderHook, waitFor, act } from '@testing-library/react'
import type { ReactNode } from 'react'
import type { Locale } from '@/types'

const es = tFor('es')

describe('carcasa y título del documento (tarea 24.1)', () => {
  it('el título cambia de idioma sin cambiar de ruta y conserva el nombre del producto', async () => {
    matchMediaMock(1280)
    const { switchLocale, router } = renderApp(ROUTES.modernization.applications, { catalogs: pseudoCatalogs() })
    await screen.findByRole('heading', { level: 1 })
    await waitFor(() => expect(document.title).toBe(`${es('shell.routeTitles.modernizationApplications')} · Quantum Studio`))
    const path = router.state.location.pathname
    switchLocale('en')
    // En los catálogos de prueba también la plantilla del título lleva el prefijo.
    expect(document.title).toBe(`[en] [en] ${es('shell.routeTitles.modernizationApplications')} · [en] Quantum Studio`)
    expect(router.state.location.pathname).toBe(path)
  })

  it('el indicador de paso usa marcadores con número y total', async () => {
    matchMediaMock(1280)
    renderApp(ROUTES.newApp.source)
    await screen.findByRole('heading', { level: 1 })
    expect(screen.getByText(es('shell.stepOf', { current: 1, total: 3 }))).toBeInTheDocument()
    expect(es('shell.stepOf', { current: 2, total: 3 })).toBe('Paso 2 de 3')
  })
})

describe('componentes comunes (tarea 24.2)', () => {
  it('el contador es cortés y usa las reglas de plural del idioma', () => {
    const prefs = createTestPreferences()
    const view = (locale: Locale, current: number, max: number) => (
      <LocaleProvider initialLocale={locale} store={prefs.store} catalogs={pseudoCatalogs()}>
        <CharCounter current={current} max={max} />
      </LocaleProvider>
    )
    const { rerender } = render(view('es', 3, 60))
    expect(screen.getByRole('status')).toHaveTextContent('3 de 60 caracteres')
    rerender(view('es', 0, 1))
    expect(screen.getByRole('status')).toHaveTextContent('0 de 1 carácter')
    rerender(view('es', 62, 60))
    expect(screen.getByRole('status')).toHaveTextContent('Excede el límite por 2 caracteres')
    rerender(view('es', 61, 60))
    expect(screen.getByRole('status')).toHaveTextContent('Excede el límite por 1 carácter')
    view('en', 3, 60)
    const english = render(view('en', 3, 60))
    expect(within(english.container).getByRole('status')).toHaveTextContent('[en] 3 de 60 caracteres')
  })
})

describe('pantallas de error y no encontrada (tarea 24.3)', () => {
  it('la página no encontrada se muestra traducida y sin claves crudas', async () => {
    matchMediaMock(1280)
    const { switchLocale } = renderApp('/no-existe', { catalogs: pseudoCatalogs() })
    expect(await screen.findByRole('heading', { name: es('errors.notFound.title') })).toBeInTheDocument()
    switchLocale('pt-BR')
    expect(screen.getByRole('heading', { name: `[pt] ${es('errors.notFound.title')}` })).toBeInTheDocument()
    expect(document.body.textContent).not.toMatch(/errors\.notFound/)
  })

  it('un error de render muestra la pantalla de error con el enlace al selector', async () => {
    matchMediaMock(1280)
    const Boom = () => {
      throw new Error('fallo de prueba')
    }
    const router = createMemoryRouter([{ path: '/', element: <Boom />, errorElement: <ErrorScreen /> }])
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const prefs = createTestPreferences({ locale: 'en' })
    render(
      <LocaleProvider initialLocale="en" store={prefs.store} catalogs={pseudoCatalogs()}>
        <RouterProvider router={router} />
      </LocaleProvider>,
    )
    expect(await screen.findByRole('heading', { name: `[en] ${es('errors.boundary.title')}` })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: `[en] ${es('errors.boundary.action')}` })[0]).toHaveAttribute('href', '/')
    spy.mockRestore()
  })
})

describe('catálogo de modernización (tarea 24.4)', () => {
  function setup(strategy?: CatalogSearchStrategy) {
    const prefs = createTestPreferences()
    const services = createMockServices({ latencyMs: 0 })
    const wrapper = ({ children }: { children: ReactNode }) => (
      <LocaleProvider initialLocale="es" store={prefs.store} catalogs={pseudoCatalogs()}>
        <ServicesProvider services={services}>
          <StudioStateProvider>{children}</StudioStateProvider>
        </ServicesProvider>
      </LocaleProvider>
    )
    return renderHook(() => useLegacyCatalog(strategy), { wrapper })
  }

  it('la búsqueda usa el texto que se muestra en el idioma activo y no altera lo escrito', async () => {
    const { result } = setup()
    await waitFor(() => expect(result.current.status).toBe('success'))
    act(() => result.current.setFilters({ search: '  Core de CUENTAS  ' }))
    expect(result.current.filters.search).toBe('  Core de CUENTAS  ')
    expect(result.current.visibleApps.map((app) => app.id)).toEqual(['legacy-01'])
    act(() => result.current.setFilters({ search: '[en]' }))
    expect(result.current.visibleApps).toEqual([])
  })

  it('una estrategia alternativa se puede sustituir sin cambiar el filtro', async () => {
    const onlyIds: CatalogSearchStrategy = { createSearchText: () => (app) => app.id }
    const { result } = setup(onlyIds)
    await waitFor(() => expect(result.current.status).toBe('success'))
    act(() => result.current.setFilters({ search: 'legacy-02' }))
    expect(result.current.visibleApps.map((app) => app.id)).toEqual(['legacy-02'])
    expect(catalogSearchStrategy).toBeDefined()
  })

  it('filtros, selección y búsqueda sobreviven a un cambio de idioma y la búsqueda sigue el texto mostrado', async () => {
    matchMediaMock(1280)
    const user = userEvent.setup()
    const { switchLocale } = renderApp(ROUTES.modernization.applications, { catalogs: pseudoCatalogs() })
    const search = await screen.findByRole('searchbox')
    await user.type(search, 'Core')
    const table = await screen.findByRole('table')
    const radio = within(table).getAllByRole('radio')[0]!
    await user.click(radio)
    const countText = () => screen.getByText(/de 15 aplicaci/).textContent
    expect(countText()).toBe(es('modernization.catalog.count', { visible: 1, count: 15 }))
    switchLocale('en')
    expect(screen.getByRole('searchbox')).toHaveValue('Core')
    expect(within(screen.getByRole('table')).getAllByRole('radio')[0]).toBeChecked()
    expect(countText()).toBe(`[en] ${es('modernization.catalog.count', { visible: 1, count: 15 })}`)
  })
})

describe('origen de nueva aplicación (tarea 24.6)', () => {
  it('el aviso de próxima disponibilidad cambia de idioma sin habilitar la generación', async () => {
    matchMediaMock(1280)
    const user = userEvent.setup()
    const { switchLocale } = renderApp(ROUTES.newApp.source, { catalogs: pseudoCatalogs() })
    await user.click(await screen.findByRole('tab', { name: es('newapp.source.customTab') }))
    expect(screen.getByText(es('newapp.source.customComingSoonDescription'))).toBeInTheDocument()
    switchLocale('pt-BR')
    expect(screen.getByText(`[pt] ${es('newapp.source.customComingSoonDescription')}`)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: `[pt] ${es('newapp.source.generate')}` })).toBeDisabled()
    expect(screen.queryByRole('form')).not.toBeInTheDocument()
  })
})
