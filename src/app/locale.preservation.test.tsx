/**
 * Un cambio de idioma conserva todo el estado del flujo (tareas 26.3 y 26.4, design 14.9; Req 8.22, 8.23, 24.14 a
 * 24.18, 28.6; casos límite 19 y 21). Se usa la tabla de rutas real y el selector operado con el teclado.
 */
import { act, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ROUTES } from '@/app/routes'
import { DEFAULT_COMPLETION_REDIRECT_MS } from '@/hooks/useSimulationRunner'
import { matchMediaMock } from '@/test/matchMedia'
import { renderApp } from '@/test/renderWithRouter'
import { tFor } from '@/test/localeFixtures'
import type { Locale } from '@/types'

const announcer = () => document.querySelector('[data-testid="live-announcer"] [role="status"]')?.textContent ?? ''
const selector = () => within(screen.getByRole('banner')).getByRole('combobox')

async function choose(user: ReturnType<typeof userEvent.setup>, locale: Locale) {
  await user.selectOptions(selector(), locale)
}

describe('PreferenceAnnouncer (tarea 26.3)', () => {
  it('no anuncia en el primer render y anuncia cada cambio en el idioma nuevo, sin mover el foco', async () => {
    matchMediaMock(1280)
    const user = userEvent.setup()
    renderApp(ROUTES.home)
    await screen.findByRole('heading', { level: 1 })
    expect(announcer()).toBe('')
    selector().focus()
    await choose(user, 'en')
    expect(announcer()).toBe('Language changed to English')
    expect(selector()).toHaveFocus()
    await choose(user, 'pt-BR')
    expect(announcer()).toBe('Idioma alterado para Português (Brasil)')
    await choose(user, 'es')
    expect(announcer()).toBe('Idioma cambiado a Español')
    expect(selector()).toHaveFocus()
  })

  it('en cambios rápidos solo queda el último mensaje', async () => {
    matchMediaMock(1280)
    const { switchLocale } = renderApp(ROUTES.home)
    await screen.findByRole('heading', { level: 1 })
    switchLocale('en')
    switchLocale('pt-BR')
    switchLocale('en')
    expect(announcer()).toBe('Language changed to English')
  })
})

describe('conservación del estado al cambiar de idioma (tarea 26.4)', () => {
  it('catálogo: búsqueda, filtros y selección se conservan y los textos, lang y título cambian', async () => {
    matchMediaMock(1280)
    const user = userEvent.setup()
    const { router } = renderApp(ROUTES.modernization.applications)
    const search = await screen.findByRole('searchbox')
    await user.type(search, 'a')
    const radios = within(await screen.findByRole('table')).getAllByRole('radio')
    await user.click(radios[1]!)
    const checked = () => within(screen.getByRole('table')).getAllByRole('radio').findIndex((r) => (r as HTMLInputElement).checked)
    const path = router.state.location.pathname
    for (const locale of ['en', 'pt-BR', 'es'] as const) {
      await choose(user, locale)
      expect(screen.getByRole('searchbox')).toHaveValue('a')
      expect(checked()).toBe(1)
      expect(router.state.location.pathname).toBe(path)
      expect(document.documentElement.lang).toBe(locale)
      await waitFor(() => expect(document.title).toBe(`${tFor(locale)('shell.routeTitles.modernizationApplications')} · Quantum Studio`))
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(tFor(locale)('shell.routeTitles.modernizationApplications'))
      expect(selector()).toHaveFocus()
    }
  })

  it('formulario: valores, errores visibles y foco se conservan; el nombre en español no se traduce (caso límite 19)', async () => {
    matchMediaMock(1280)
    const user = userEvent.setup()
    renderApp(ROUTES.newApp.source)
    await user.click(await screen.findByRole('tab', { name: 'Aplicación personalizada' }))
    const name = screen.getByLabelText(/^Nombre de la aplicación/)
    await user.type(name, 'Gestión de Turnos')
    const description = screen.getByLabelText(/^Descripción del negocio/)
    await user.type(description, 'corta')
    await user.tab()
    expect(screen.getByText(tFor('es')('errors.validation.tooShort', { min: 20 }))).toBeInTheDocument()
    await choose(user, 'en')
    expect(screen.getByLabelText(/^Application name/)).toHaveValue('Gestión de Turnos')
    expect(screen.getByLabelText(/^Business description/)).toHaveValue('corta')
    expect(screen.getByText(tFor('en')('errors.validation.tooShort', { min: 20 }))).toBeInTheDocument()
    expect(screen.getByLabelText(/^Business description/)).toHaveAttribute('aria-invalid', 'true')
    await choose(user, 'pt-BR')
    expect(screen.getByLabelText(/^Nome da aplicação/)).toHaveValue('Gestión de Turnos')
    expect(screen.getByText(tFor('pt-BR')('errors.validation.tooShort', { min: 20 }))).toBeInTheDocument()
    expect(selector()).toHaveFocus()
  })

  it('el modo de origen y la plantilla elegida se conservan', async () => {
    matchMediaMock(1280)
    const user = userEvent.setup()
    renderApp(ROUTES.newApp.source)
    const group = await screen.findByRole('radiogroup', { name: 'Plantillas de aplicación' })
    await user.click(within(group).getAllByRole('radio')[2]!)
    await choose(user, 'en')
    const english = screen.getByRole('radiogroup', { name: 'Application templates' })
    expect((within(english).getAllByRole('radio')[2] as HTMLInputElement).checked).toBe(true)
    expect(screen.getByRole('tab', { name: 'Templates' })).toHaveAttribute('aria-selected', 'true')
  })

  it('un diálogo de confirmación abierto sigue abierto y cambia de idioma', async () => {
    matchMediaMock(1280)
    vi.useFakeTimers({ shouldAdvanceTime: true })
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
      const { router, switchLocale } = renderApp(ROUTES.home)
      await screen.findByRole('heading', { level: 1 })
      await user.click(screen.getByRole('link', { name: /Iniciar modernización/ }))
      const table = await screen.findByRole('table')
      await user.click(within(table).getAllByRole('radio')[0]!)
      await user.click(screen.getByRole('button', { name: 'Iniciar evaluación' }))
      await screen.findByRole('list', { name: 'Pasos del proceso' })
      await user.click(within(screen.getByRole('banner')).getByRole('link', { name: 'Inicio' }))
      const dialog = await screen.findByRole('alertdialog')
      expect(dialog).toHaveTextContent(tFor('es')('workflow.leave.title'))
      switchLocale('en')
      expect(screen.getByRole('alertdialog')).toHaveTextContent(tFor('en')('workflow.leave.title'))
      expect(router.state.location.pathname).toBe(ROUTES.modernization.assessment)
    } finally {
      vi.useRealTimers()
    }
  })

  it('una simulación completada no se vuelve a ejecutar ni pide confirmación; diez cambios dejan el último', async () => {
    matchMediaMock(1280)
    vi.useFakeTimers({ shouldAdvanceTime: true })
    try {
      const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
      const { services, router, switchLocale } = renderApp(ROUTES.newApp.source)
      const spy = vi.spyOn(services.applicationGeneration, 'runGeneration')
      const group = await screen.findByRole('radiogroup', { name: 'Plantillas de aplicación' })
      await user.click(within(group).getAllByRole('radio')[0]!)
      await user.click(screen.getByRole('button', { name: 'Generar aplicación' }))
      await waitFor(() => expect(spy).toHaveBeenCalledTimes(1))
      await act(() => vi.advanceTimersByTimeAsync(60_000))
      await act(() => vi.advanceTimersByTimeAsync(DEFAULT_COMPLETION_REDIRECT_MS))
      await waitFor(() => expect(router.state.location.pathname).toBe(ROUTES.newApp.result))
      expect(spy).toHaveBeenCalledTimes(1)
      const locales: Locale[] = ['en', 'pt-BR', 'es', 'en', 'pt-BR', 'es', 'en', 'pt-BR', 'es', 'en']
      for (const locale of locales) switchLocale(locale)
      expect(document.documentElement.lang).toBe('en')
      expect(spy).toHaveBeenCalledTimes(1)
      expect(screen.queryByRole('alertdialog')).toBeNull()
      expect(router.state.location.pathname).toBe(ROUTES.newApp.result)
    } finally {
      vi.useRealTimers()
    }
  })
})
