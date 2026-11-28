import { screen } from '@/test/render'
import userEvent from '@testing-library/user-event'
import { tFor } from '@/test/localeFixtures'
import { fastServices } from '@/test/fastServices'
import { renderApp } from '@/test/renderWithRouter'
const esText = tFor('es')

describe('Navegación y guardas', () => {
  it.each([
    ['/modernizacion/evaluacion', esText('shell.routeTitles.modernizationApplications'), esText('workflow.redirect.noApplication')],
    ['/modernizacion/informe', esText('shell.routeTitles.modernizationApplications'), esText('workflow.redirect.noAssessment')],
    ['/nueva-app/generacion', esText('shell.routeTitles.newAppSource'), esText('workflow.redirect.noSource')],
    ['/nueva-app/resultado', esText('shell.routeTitles.newAppSource'), esText('workflow.redirect.noGeneration')],
  ])('%s sin estado redirige y explica el motivo', async (route, heading, message) => {
    const { router } = renderApp(route)
    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
    expect(screen.getByText(message)).toBeInTheDocument()
    expect(router.state.location.pathname).not.toBe(route)
  })

  it('un error de renderizado muestra la pantalla de error con enlace al inicio', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const services = fastServices()
    services.modernization.listLegacyApplications = () => {
      throw new Error('fallo inesperado de renderizado')
    }
    // Una excepción síncrona no controlada llega al rrorElement del router.
    renderApp('/modernizacion/aplicaciones', { services })
    expect(await screen.findByRole('heading', { level: 1, name: esText('errors.boundary.title') })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: esText('errors.boundary.action') })).toHaveAttribute('href', '/')
    spy.mockRestore()
  })

  it('atrás y adelante muestran la pantalla coherente con el estado y no repiten una simulación completada', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/modernizacion/aplicaciones', { services: fastServices({ assessmentDurationMs: 500 }) })
    await screen.findByRole('radiogroup', { name: esText('modernization.catalog.listLabel') })
    await user.click(screen.getAllByRole('radio')[0]!)
    await user.click(screen.getByRole('button', { name: new RegExp(esText('modernization.catalog.start')) }))
    await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.modernizationReport') }, { timeout: 8000 })

    await router.navigate(-1)
    // La evaluación completada se muestra con "Continuar" y no vuelve a ejecutarse.
    await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.modernizationAssessment') })
    expect(await screen.findByRole('button', { name: esText('common.actions.continue') })).toBeInTheDocument()
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()

    await router.navigate(1)
    expect(await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.modernizationReport') })).toBeInTheDocument()
    await screen.findByText(esText('modernization.report.placeholderTitle'))
  }, 30000)

  it('dos instancias de la aplicación tienen estado independiente', async () => {
    const user = userEvent.setup()
    const first = renderApp('/modernizacion/aplicaciones')
    await screen.findByRole('radiogroup', { name: esText('modernization.catalog.listLabel') })
    await user.click(screen.getAllByRole('radio')[0]!)
    expect(screen.getByRole('button', { name: new RegExp(esText('modernization.catalog.start')) })).toBeEnabled()
    first.unmount()
    renderApp('/modernizacion/aplicaciones')
    await screen.findByRole('radiogroup', { name: esText('modernization.catalog.listLabel') })
    expect(screen.getByRole('button', { name: new RegExp(esText('modernization.catalog.start')) })).toBeDisabled()
  })

  it('cada ruta del flujo tiene un título de documento propio', async () => {
    renderApp('/nueva-app/origen')
    await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.newAppSource') })
    expect(document.title).toBe(`${esText('shell.routeTitles.newAppSource')} · Quantum Studio`)
  })
})

