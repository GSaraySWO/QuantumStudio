/** LanguageSelector y PreferenceControls (tareas 26.1 y 26.2). */
import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useEffect } from 'react'
import { axe } from 'vitest-axe'
import { LocaleProvider } from '@/app/providers/LocaleProvider'
import { ThemeProvider } from '@/app/providers/ThemeProvider'
import { ROUTES } from '@/app/routes'
import { LOCALE_STORAGE_KEY } from '@/preferences/constants'
import { matchMediaMock } from '@/test/matchMedia'
import { createTestPreferences } from '@/test/preferencesFixtures'
import { renderApp } from '@/test/renderWithRouter'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import ErrorScreen from '@/pages/ErrorScreen'
import { LanguageSelector } from './LanguageSelector'

function renderSelector(prefs = createTestPreferences()) {
  let mounts = 0
  function Counter() {
    useEffect(() => {
      mounts += 1
    }, [])
    return <LanguageSelector />
  }
  const view = render(
    <LocaleProvider initialLocale="es" store={prefs.store}>
      <ThemeProvider initialPreference="system" initialSystemPrefersDark={false} store={prefs.store}>
        <Counter />
      </ThemeProvider>
    </LocaleProvider>,
  )
  return { ...view, prefs, mounts: () => mounts }
}

describe('LanguageSelector (tarea 26.1)', () => {
  it('ofrece los tres idiomas con su nombre nativo y su lang', () => {
    renderSelector()
    const select = screen.getByRole('combobox', { name: 'Idioma' })
    const options = within(select).getAllByRole('option')
    expect(options.map((o) => o.textContent)).toEqual(['Español', 'English', 'Português (Brasil)'])
    expect(options.map((o) => o.getAttribute('lang'))).toEqual(['es', 'en', 'pt-BR'])
    expect((options[0] as HTMLOptionElement).selected).toBe(true)
  })

  it('se opera solo con el teclado, cambia el nombre accesible y conserva el foco sin remontar', async () => {
    const user = userEvent.setup()
    const { mounts, prefs } = renderSelector()
    const select = screen.getByRole('combobox', { name: 'Idioma' })
    await user.tab()
    expect(select).toHaveFocus()
    await user.selectOptions(select, 'en')
    expect(screen.getByRole('combobox', { name: 'Language' })).toBe(select)
    expect(select).toHaveFocus()
    expect(document.documentElement.lang).toBe('en')
    expect(prefs.storage.writes).toEqual([[LOCALE_STORAGE_KEY, 'en']])
    await user.selectOptions(select, 'pt-BR')
    expect(screen.getByRole('combobox', { name: 'Idioma' })).toBe(select)
    expect((within(select).getByRole('option', { name: 'Português (Brasil)' }) as HTMLOptionElement).selected).toBe(true)
    expect(mounts()).toBe(1)
  })

  it('tiene un objetivo táctil de 44 px en móvil y no tiene violaciones axe', async () => {
    const { container } = renderSelector()
    expect(screen.getByRole('combobox')).toHaveClass('min-h-11')
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('PreferenceControls en la carcasa (tarea 26.2)', () => {
  const screens = [
    ROUTES.home,
    ROUTES.modernization.applications,
    ROUTES.modernization.assessment,
    ROUTES.modernization.report,
    ROUTES.newApp.source,
    ROUTES.newApp.generation,
    ROUTES.newApp.result,
    '/no-existe',
  ]

  it.each(screens)('desde 1024 px el selector está en línea en el encabezado (%s)', async (route) => {
    matchMediaMock(1280)
    renderApp(route)
    const banner = await screen.findByRole('banner')
    expect(await within(banner).findByRole('combobox', { name: 'Idioma' })).toBeInTheDocument()
  })

  it.each([320, 768])('por debajo de 1024 px (%i px) está en el grupo Preferencias del menú y el menú devuelve el foco', async (width) => {
    matchMediaMock(width)
    const user = userEvent.setup()
    renderApp(ROUTES.home)
    const button = await screen.findByRole('button', { name: 'Abrir menú' })
    expect(within(screen.getByRole('banner')).queryByRole('combobox')).toBeNull()
    button.focus()
    await user.keyboard('{Enter}')
    const dialog = await screen.findByRole('dialog')
    const group = within(dialog).getByRole('region', { name: 'Preferencias' })
    expect(within(group).getByRole('combobox', { name: 'Idioma' })).toBeInTheDocument()
    expect(group.className).toContain('min-w-0')
    await user.keyboard('{Escape}')
    expect(button).toHaveFocus()
  })

  it('el selector también está en la pantalla de error del router', async () => {
    matchMediaMock(1280)
    const Boom = () => {
      throw new Error('fallo de prueba')
    }
    const router = createMemoryRouter([{ path: '/', element: <Boom />, errorElement: <ErrorScreen /> }])
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const prefs = createTestPreferences()
    render(
      <LocaleProvider initialLocale="es" store={prefs.store}>
        <ThemeProvider initialPreference="system" initialSystemPrefersDark={false} store={prefs.store}>
          <RouterProvider router={router} />
        </ThemeProvider>
      </LocaleProvider>,
    )
    const banner = await screen.findByRole('banner')
    expect(within(banner).getByRole('combobox', { name: 'Idioma' })).toBeInTheDocument()
    await act(async () => {
      await userEvent.selectOptions(within(banner).getByRole('combobox'), 'en')
    })
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Something went wrong')
    spy.mockRestore()
  })

  it('con las etiquetas en pt-BR el grupo del encabezado se ajusta sin desbordar', async () => {
    matchMediaMock(1024)
    renderApp(ROUTES.home, { locale: 'pt-BR' })
    const group = await screen.findByRole('group', { name: 'Preferências' })
    expect(group.className).toMatch(/flex-wrap/)
    expect(group.className).toMatch(/min-w-0/)
  })

  it('sin violaciones axe con el selector en el encabezado', async () => {
    matchMediaMock(1280)
    const { container } = renderApp(ROUTES.home)
    await screen.findByRole('heading', { level: 1 })
    expect(await axe(container)).toHaveNoViolations()
  })
})
