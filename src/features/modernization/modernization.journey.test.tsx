import { screen, waitFor, within } from '@/test/render'
import userEvent from '@testing-library/user-event'
import { tFor } from '@/test/localeFixtures'
import { fastServices } from '@/test/fastServices'
import { renderApp } from '@/test/renderWithRouter'
const esText = tFor('es')

/** Panel de error de la simulación (distinto de la región viva global, que también usa role=alert). */
async function failurePanel(text: string): Promise<HTMLElement> {
  const element = await screen.findByText(text, {}, { timeout: 8000 })
  const panel = element.closest<HTMLElement>('[role="alert"]')
  if (!panel) throw new Error('No se encontró el panel de error')
  return panel
}

describe('Recorrido de modernización', () => {
  it('catálogo, filtros, selección, evaluación e informe hasta reiniciar', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/', { services: fastServices() })

    await user.click(await screen.findByRole('link', { name: new RegExp(esText('scenarios.modernization.action')) }))
    expect(await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.modernizationApplications') })).toBeInTheDocument()
    expect(screen.getByText(esText('shell.stepOf', { current: 1, total: 3 }))).toBeInTheDocument()

    const start = screen.getByRole('button', { name: new RegExp(esText('modernization.catalog.start')) })
    expect(start).toBeDisabled()
    await screen.findByRole('radiogroup', { name: esText('modernization.catalog.listLabel') })
    expect(screen.getByText(/15 de 15 aplicaciones/)).toBeInTheDocument()

    await user.type(screen.getByLabelText(esText('modernization.catalog.searchLabel')), 'cobol')
    expect(screen.queryByText(/15 de 15 aplicaciones/)).not.toBeInTheDocument()
    const radios = screen.getAllByRole('radio')
    expect(radios.length).toBeGreaterThan(0)
    await user.click(radios[0]!)
    expect(start).toBeEnabled()

    // Un filtro sin resultados oculta la selección pero la conserva.
    await user.clear(screen.getByLabelText(esText('modernization.catalog.searchLabel')))
    await user.type(screen.getByLabelText(esText('modernization.catalog.searchLabel')), 'zzzz-sin-resultados')
    expect(await screen.findByText(esText('modernization.catalog.emptyTitle'))).toBeInTheDocument()
    expect(screen.getByText(esText('modernization.catalog.hiddenNotice'))).toBeInTheDocument()
    await user.click(screen.getAllByRole('button', { name: esText('modernization.catalog.clearFilters') })[0]!)
    expect(screen.queryByText(esText('modernization.catalog.hiddenNotice'))).not.toBeInTheDocument()

    await user.click(start)
    expect(await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.modernizationAssessment') })).toBeInTheDocument()
    expect(screen.getByText(esText('shell.stepOf', { current: 2, total: 3 }))).toBeInTheDocument()
    expect(screen.getAllByRole('listitem').length).toBeGreaterThanOrEqual(8)

    // Al completar navega solo al informe.
    expect(await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.modernizationReport') }, { timeout: 8000 })).toBeInTheDocument()
    expect(await screen.findByText(esText('modernization.report.placeholderTitle'))).toBeInTheDocument()
    expect(screen.getByText(esText('modernization.report.engine.simulated'))).toBeInTheDocument()
    expect(screen.getByText(esText('modernization.report.statusValue.completed'))).toBeInTheDocument()

    await user.click(screen.getAllByRole('button', { name: esText('modernization.report.restart') })[0]!)
    expect(await screen.findByRole('heading', { level: 1, name: esText('scenarios.selector.title') })).toBeInTheDocument()
    await user.click(await screen.findByRole('link', { name: new RegExp(esText('scenarios.modernization.action')) }))
    await screen.findByRole('radiogroup', { name: esText('modernization.catalog.listLabel') })
    expect(screen.getByRole('button', { name: new RegExp(esText('modernization.catalog.start')) })).toBeDisabled()
    expect(router.state.location.pathname).toBe('/modernizacion/aplicaciones')
  }, 30000)

  it('un fallo en el paso 5 permite reintentar desde ese paso y llegar al informe', async () => {
    const user = userEvent.setup()
    renderApp('/modernizacion/aplicaciones', {
      services: fastServices({ failures: [{ target: 'assessment', stepId: 'evaluate-rules', mode: 'once' }] }),
    })
    await screen.findByRole('radiogroup', { name: esText('modernization.catalog.listLabel') })
    await user.click(screen.getAllByRole('radio')[0]!)
    await user.click(screen.getByRole('button', { name: new RegExp(esText('modernization.catalog.start')) }))

    const alert = await failurePanel(esText('workflow.simulation.failedStep', { label: esText('workflow.assessment.steps.evaluate-rules.name') }))
    const items = within(screen.getByRole('list', { name: esText('workflow.simulation.stepList') })).getAllByRole('listitem')
    expect(items.slice(0, 4).every((item) => item.dataset.status === 'completed')).toBe(true)
    expect(items[4]?.dataset.status).toBe('failed')

    await user.click(within(alert).getByRole('button', { name: esText('common.actions.retry') }))
    expect(await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.modernizationReport') }, { timeout: 10000 })).toBeInTheDocument()
  }, 30000)

  it('volver desde el error cancela la evaluación y regresa a la selección', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/modernizacion/aplicaciones', {
      services: fastServices({ failures: [{ target: 'assessment', stepId: 'read-source-code', mode: 'always' }] }),
    })
    await screen.findByRole('radiogroup', { name: esText('modernization.catalog.listLabel') })
    await user.click(screen.getAllByRole('radio')[0]!)
    await user.click(screen.getByRole('button', { name: new RegExp(esText('modernization.catalog.start')) }))
    const alert = await failurePanel(esText('workflow.simulation.failedStep', { label: esText('workflow.assessment.steps.read-source-code.name') }))
    await user.click(within(alert).getByRole('button', { name: esText('common.actions.back') }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/modernizacion/aplicaciones'))
    expect(screen.getByRole('button', { name: new RegExp(esText('modernization.catalog.start')) })).toBeEnabled()
  }, 30000)

  it('salir con una evaluación en curso pide confirmación y cancela al confirmar', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/modernizacion/aplicaciones', { services: fastServices({ assessmentDurationMs: 20000 }) })
    await screen.findByRole('radiogroup', { name: esText('modernization.catalog.listLabel') })
    await user.click(screen.getAllByRole('radio')[0]!)
    await user.click(screen.getByRole('button', { name: new RegExp(esText('modernization.catalog.start')) }))
    await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.modernizationAssessment') })

    await user.click(screen.getByRole('button', { name: esText('shell.nav.backToStart') }))
    const dialog = await screen.findByRole('alertdialog')
    await user.click(within(dialog).getByRole('button', { name: esText('workflow.leave.stay') }))
    expect(router.state.location.pathname).toBe('/modernizacion/evaluacion')

    await user.click(screen.getByRole('button', { name: esText('shell.nav.backToStart') }))
    await user.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: esText('workflow.leave.confirm') }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
  }, 30000)

  it('recargar la evaluación sin estado vuelve a la selección con un aviso', async () => {
    renderApp('/modernizacion/evaluacion')
    expect(await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.modernizationApplications') })).toBeInTheDocument()
    expect(screen.getByText(esText('workflow.redirect.noApplication'))).toBeInTheDocument()
  })
})

