import { screen, waitFor, within } from '@/test/render'
import userEvent from '@testing-library/user-event'
import { tFor } from '@/test/localeFixtures'
import { fastServices } from '@/test/fastServices'
import { renderApp } from '@/test/renderWithRouter'
import { renderWithProviders } from '@/test/renderWithProviders'
import { Routes, Route } from 'react-router-dom'
import { initialNewAppState, StudioStateProvider } from '@/state'
import GenerationPage from './pages/GenerationPage'
import ResultPage from './pages/ResultPage'
import type { ApplicationSource } from '@/types'

const esText = tFor('es')

async function failurePanel(text: string): Promise<HTMLElement> {
  const element = await screen.findByText(text, {}, { timeout: 8000 })
  const panel = element.closest<HTMLElement>('[role="alert"]')
  if (!panel) throw new Error('No se encontró el panel de error')
  return panel
}

async function generate(user: ReturnType<typeof userEvent.setup>, index = 0) {
  const group = await screen.findByRole('radiogroup', { name: esText('newapp.source.templatesLabel') })
  await user.click(within(group).getAllByRole('radio')[index]!)
  await user.click(screen.getByRole('button', { name: esText('newapp.source.generate') }))
}

describe('Recorrido de nueva aplicación', () => {
  it('plantilla, generación, demo embebido y en otra pestaña, arquitectura y costos', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/', { services: fastServices() })
    await user.click(await screen.findByRole('link', { name: new RegExp(esText('scenarios.new-app.action')) }))
    expect(await screen.findByRole('button', { name: esText('newapp.source.generate') })).toBeDisabled()
    await generate(user)
    expect(await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.newAppGeneration') })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: esText('workflow.simulation.stepList') }).children).toHaveLength(10)
    expect(await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.newAppResult') }, { timeout: 10000 })).toBeInTheDocument()
    await screen.findByText(esText('cost.summaryTitle'))
    expect(screen.getByText(esText('cost.notice.illustrative'))).toBeInTheDocument()
    expect(screen.getByText('AWS Chile')).toBeInTheDocument()
    expect(screen.getByText('Próximamente')).toBeInTheDocument()
    expect(screen.queryByText(/São Paulo/)).not.toBeInTheDocument()
    const link = await screen.findByRole('link', { name: esText('newapp.result.open') })
    expect(link).toHaveAttribute('href', '/qsd/01_crm_comercial.html')
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link).not.toHaveAttribute('download')
    const frame = screen.getByTitle(esText('a11y.preview.title', { name: 'CRM Comercial' }))
    expect(frame).toHaveAttribute('src', link.getAttribute('href'))
    expect(frame).not.toHaveAttribute('srcdoc')
    expect(frame).not.toHaveAttribute('sandbox')
    expect(screen.queryByRole('button', { name: esText('newapp.result.previewShow') })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Descargar HTML/ })).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: esText('newapp.result.restart') }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
  }, 30000)

  it('personalizados muestra Próximamente, no permite generar y conserva la plantilla elegida', async () => {
    const user = userEvent.setup()
    const services = fastServices()
    const run = vi.spyOn(services.applicationGeneration, 'runGeneration')
    const { router } = renderApp('/nueva-app/origen', { services })
    const group = await screen.findByRole('radiogroup', { name: esText('newapp.source.templatesLabel') })
    await user.click(within(group).getAllByRole('radio')[2]!)
    await user.click(screen.getByRole('tab', { name: esText('newapp.source.customTab') }))
    expect(screen.getByRole('heading', { name: esText('newapp.source.customComingSoon') })).toBeInTheDocument()
    expect(screen.getByText(esText('newapp.source.customComingSoonDescription'))).toBeInTheDocument()
    expect(screen.queryByRole('form')).not.toBeInTheDocument()
    const button = screen.getByRole('button', { name: esText('newapp.source.generate') })
    expect(button).toBeDisabled()
    await user.click(button)
    expect(router.state.location.pathname).toBe('/nueva-app/origen')
    expect(run).not.toHaveBeenCalled()
    await user.click(screen.getByRole('tab', { name: esText('newapp.source.templatesTab') }))
    expect((await screen.findAllByRole('radio'))[2]).toBeChecked()
    expect(screen.getByRole('button', { name: esText('newapp.source.generate') })).toBeEnabled()
  })

  it('un fallo del último paso se reintenta solo desde ese paso', async () => {
    const user = userEvent.setup()
    renderApp('/nueva-app/origen', {
      services: fastServices({ failures: [{ target: 'generation', stepId: 'prepare-cloud-architecture', mode: 'once' }] }),
    })
    await generate(user, 2)
    const panel = await failurePanel(esText('workflow.simulation.failedStep', { label: esText('workflow.generation.steps.prepare-cloud-architecture.name') }))
    const items = within(screen.getByRole('list', { name: esText('workflow.simulation.stepList') })).getAllByRole('listitem')
    expect(items.slice(0, 9).every((item) => item.dataset.status === 'completed')).toBe(true)
    await user.click(within(panel).getByRole('button', { name: esText('common.actions.retry') }))
    expect(await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.newAppResult') }, { timeout: 8000 })).toBeInTheDocument()
  }, 30000)

  it.each([
    ['html', 'newapp.result.appErrorTitle'],
    ['architecture', 'architecture.errorTitle'],
    ['cost', 'cost.errorTitle'],
  ] as const)('un fallo de %s se reintenta independientemente', async (target, key) => {
    const user = userEvent.setup()
    renderApp('/nueva-app/origen', { services: fastServices({ failures: [{ target, mode: 'once' }] }) })
    await generate(user)
    const panel = await failurePanel(esText(key))
    if (target === 'html') {
      expect(document.querySelector('iframe')).toBeNull()
      expect(screen.queryByRole('link', { name: esText('newapp.result.open') })).not.toBeInTheDocument()
      expect(await screen.findByText(esText('cost.summaryTitle'))).toBeInTheDocument()
    } else {
      expect(await screen.findByRole('link', { name: esText('newapp.result.open') })).toBeInTheDocument()
    }
    await user.click(within(panel).getByRole('button', { name: esText('common.actions.retry') }))
    expect(await screen.findByRole('link', { name: esText('newapp.result.open') })).toBeInTheDocument()
    expect(await screen.findByText(esText('cost.summaryTitle'))).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByText(esText(key))).not.toBeInTheDocument())
  }, 30000)

  it('cambiar la plantilla borra el resultado anterior y repetirla no vuelve a generar', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/nueva-app/origen', { services: fastServices() })
    await generate(user)
    const first = await screen.findByRole('link', { name: esText('newapp.result.open') }, { timeout: 12000 })
    expect(first).toHaveAttribute('href', '/qsd/01_crm_comercial.html')
    await router.navigate('/nueva-app/origen')
    await generate(user, 1)
    expect(await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.newAppGeneration') })).toBeInTheDocument()
    const second = await screen.findByRole('link', { name: esText('newapp.result.open') }, { timeout: 12000 })
    expect(second).toHaveAttribute('href', '/qsd/02_control_inventario.html')
    expect(screen.getByTitle(esText('a11y.preview.title', { name: 'Control de Inventario' }))).toHaveAttribute('src', second.getAttribute('href'))
    await router.navigate('/nueva-app/origen')
    await user.click(await screen.findByRole('button', { name: esText('newapp.source.generate') }))
    expect(await screen.findByRole('button', { name: esText('common.actions.continue') })).toBeInTheDocument()
  }, 30000)

  it('el resultado sin generación completada vuelve al origen', async () => {
    renderApp('/nueva-app/resultado')
    expect(await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.newAppSource') })).toBeInTheDocument()
  })

  it.each([
    ['/nueva-app/generacion', GenerationPage],
    ['/nueva-app/resultado', ResultPage],
  ] as const)('bloquea %s con una fuente personalizada previa', async (route, Page) => {
    const source: ApplicationSource = {
      kind: 'custom',
      requirements: {
        name: 'Mi aplicación',
        description: 'Una descripción suficientemente larga.',
        domain: 'finance',
        objectives: ['Reducir tiempos'],
        features: ['Gestionar solicitudes'],
        userTypes: ['Analista'],
      },
    }
    const initial = initialNewAppState()
    renderWithProviders(
      <StudioStateProvider initialNewApp={{ ...initial, source, generation: { ...initial.generation, status: 'completed' } }}>
        <Routes>
          <Route path={route} element={<Page />} />
          <Route path="/nueva-app/origen" element={<h1>Origen protegido</h1>} />
        </Routes>
      </StudioStateProvider>,
      { route },
    )
    expect(await screen.findByRole('heading', { name: 'Origen protegido' })).toBeInTheDocument()
  })
})
