import { screen, waitFor, within } from '@/test/render'
import userEvent from '@testing-library/user-event'
import { tFor } from '@/test/localeFixtures'
import { fastServices } from '@/test/fastServices'
import { renderApp } from '@/test/renderWithRouter'
const esText = tFor('es')


async function failurePanel(text: string): Promise<HTMLElement> {
  const element = await screen.findByText(text, {}, { timeout: 8000 })
  const panel = element.closest<HTMLElement>('[role="alert"]')
  if (!panel) throw new Error('No se encontró el panel de error')
  return panel
}

async function fillValidForm(user: ReturnType<typeof userEvent.setup>, name = 'Gestor de pedidos') {
  await user.type(screen.getByLabelText(new RegExp(`^${esText('newapp.form.name')}`)), name)
  await user.type(screen.getByLabelText(new RegExp(`^${esText('newapp.form.description')}`)), 'Aplicación para gestionar pedidos de clientes y su despacho.')
  await user.click(screen.getByRole('combobox', { name: new RegExp(esText('newapp.form.domain')) }))
  await user.click(await screen.findByRole('option', { name: esText('newapp.businessDomain.logistics') }))
  await user.type(screen.getByLabelText(new RegExp(`^${esText('newapp.form.objectivesItem', { n: 1 })}`)), 'Reducir los tiempos de entrega')
  await user.type(screen.getByLabelText(new RegExp(`^${esText('newapp.form.featuresItem', { n: 1 })}`)), 'Seguimiento de pedidos')
  await user.type(screen.getByLabelText(new RegExp(`^${esText('newapp.form.userTypesItem', { n: 1 })}`)), 'Operador')
}

describe('Recorrido de nueva aplicación', () => {
  let open: ReturnType<typeof vi.fn>
  beforeEach(() => {
    open = vi.fn(() => ({ opener: 'studio' }) as unknown as Window)
    vi.stubGlobal('open', open)
  })
  afterEach(() => vi.unstubAllGlobals())

  it('plantilla, generación, resultado con aplicación, arquitectura y costos', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/', { services: fastServices() })
    await user.click(await screen.findByRole('link', { name: new RegExp(esText('scenarios.new-app.action')) }))
    const generate = await screen.findByRole('button', { name: esText('newapp.source.generate') })
    expect(generate).toBeDisabled()
    const group = await screen.findByRole('radiogroup', { name: esText('newapp.source.templatesLabel') })
    expect(within(group).getAllByRole('radio')).toHaveLength(8)
    await user.click(within(group).getAllByRole('radio')[0]!)
    expect(generate).toBeEnabled()
    await user.click(generate)

    expect(await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.newAppGeneration') })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: esText('workflow.simulation.stepList') }).children).toHaveLength(10)

    expect(await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.newAppResult') }, { timeout: 10000 })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { level: 2, name: esText('newapp.result.appTitle') })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { level: 2, name: esText('architecture.title') })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { level: 2, name: esText('cost.title') })).toBeInTheDocument()
    await screen.findByText(esText('cost.summaryTitle'))
    expect(screen.getByText(esText('cost.notice.illustrative'))).toBeInTheDocument()
    expect(screen.getByText('AWS Chile')).toBeInTheDocument()
    expect(screen.getByText('Próximamente')).toBeInTheDocument()
    expect(screen.queryByText(/São Paulo/)).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Descargar HTML/ })).not.toBeInTheDocument()

    const openButton = await screen.findByRole('button', { name: esText('newapp.result.open') })
    await user.dblClick(openButton)
    expect(open).toHaveBeenCalledTimes(1)
    expect(open).toHaveBeenCalledWith('blob:mock-url', '_blank')
    expect(URL.createObjectURL).toHaveBeenCalled()

    await user.click(screen.getByRole('button', { name: esText('newapp.result.previewShow') }))
    const frame = screen.getByTitle(new RegExp(esText('a11y.preview.title', { name: '' })))
    expect(frame).toHaveAttribute('sandbox', 'allow-scripts')

    await user.click(screen.getByRole('button', { name: esText('newapp.result.restart') }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
  }, 40000)

  it('una ventana bloqueada informa que deben permitirse ventanas emergentes', async () => {
    open.mockReturnValue(null)
    const user = userEvent.setup()
    renderApp('/nueva-app/origen', { services: fastServices() })
    const group = await screen.findByRole('radiogroup', { name: esText('newapp.source.templatesLabel') })
    await user.click(within(group).getAllByRole('radio')[1]!)
    await user.click(screen.getByRole('button', { name: esText('newapp.source.generate') }))
    await user.click(await screen.findByRole('button', { name: esText('newapp.result.open') }, { timeout: 12000 }))
    expect(await screen.findByText(esText('newapp.result.blockedTitle'))).toBeInTheDocument()
    expect(screen.getByText(esText('newapp.result.blockedDescription'))).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Descargar HTML/ })).not.toBeInTheDocument()
  }, 40000)

  it('formulario personalizado: errores, foco, valores conservados y envío', async () => {
    const user = userEvent.setup()
    renderApp('/nueva-app/origen', { services: fastServices() })
    await user.click(await screen.findByRole('tab', { name: esText('newapp.source.customTab') }))
    const generate = screen.getByRole('button', { name: esText('newapp.source.generate') })
    expect(generate).toHaveAttribute('aria-disabled', 'true')

    await user.click(generate)
    const name = screen.getByLabelText(new RegExp(`^${esText('newapp.form.name')}`))
    expect(name).toHaveFocus()
    expect(name).toHaveAttribute('aria-invalid', 'true')
    expect(screen.getAllByText(esText('errors.validation.required')).length).toBeGreaterThan(1)

    await user.type(name, '<script>alert(1)</script>')
    expect(screen.getByText(`${'<script>alert(1)</script>'.length} de 60 caracteres`)).toBeInTheDocument()

    // Cambiar de pestaña conserva lo escrito.
    await user.click(screen.getByRole('tab', { name: esText('newapp.source.templatesTab') }))
    await user.click(screen.getByRole('tab', { name: esText('newapp.source.customTab') }))
    expect(screen.getByLabelText(new RegExp(`^${esText('newapp.form.name')}`))).toHaveValue('<script>alert(1)</script>')

    await user.clear(screen.getByLabelText(new RegExp(`^${esText('newapp.form.name')}`)))
    await fillValidForm(user)
    expect(screen.getByRole('button', { name: esText('newapp.source.generate') })).not.toHaveAttribute('aria-disabled')
    await user.click(screen.getByRole('button', { name: esText('newapp.source.generate') }))
    expect(await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.newAppGeneration') })).toBeInTheDocument()
    expect(await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.newAppResult') }, { timeout: 12000 })).toBeInTheDocument()
    expect((await screen.findAllByText(/Gestor de pedidos/)).length).toBeGreaterThan(0)
  }, 50000)

  it('rechaza elementos duplicados y permite agregar y quitar filas', async () => {
    const user = userEvent.setup()
    renderApp('/nueva-app/origen')
    await user.click(await screen.findByRole('tab', { name: esText('newapp.source.customTab') }))
    await user.click(screen.getByRole('button', { name: esText('newapp.form.featuresAdd') }))
    const first = screen.getByLabelText(new RegExp(`^${esText('newapp.form.featuresItem', { n: 1 })}`))
    const second = screen.getByLabelText(new RegExp(`^${esText('newapp.form.featuresItem', { n: 2 })}`))
    await user.type(first, 'Búsqueda')
    await user.type(second, 'búsqueda')
    await user.tab()
    expect(await screen.findByText(esText('errors.validation.duplicate'))).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: esText('newapp.form.featuresRemove', { n: 2 }) }))
    expect(screen.queryByLabelText(new RegExp(`^${esText('newapp.form.featuresItem', { n: 2 })}`))).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: esText('newapp.form.featuresRemove', { n: 1 }) })).toBeDisabled()
  }, 20000)

  it('un fallo en el último paso de la generación se reintenta solo desde ese paso', async () => {
    const user = userEvent.setup()
    renderApp('/nueva-app/origen', {
      services: fastServices({ failures: [{ target: 'generation', stepId: 'prepare-cloud-architecture', mode: 'once' }] }),
    })
    const group = await screen.findByRole('radiogroup', { name: esText('newapp.source.templatesLabel') })
    await user.click(within(group).getAllByRole('radio')[2]!)
    await user.click(screen.getByRole('button', { name: esText('newapp.source.generate') }))
    const panel = await failurePanel(esText('workflow.simulation.failedStep', { label: esText('workflow.generation.steps.prepare-cloud-architecture.name') }))
    const items = within(screen.getByRole('list', { name: esText('workflow.simulation.stepList') })).getAllByRole('listitem')
    expect(items.slice(0, 9).every((item) => item.dataset.status === 'completed')).toBe(true)
    await user.click(within(panel).getByRole('button', { name: esText('common.actions.retry') }))
    expect(await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.newAppResult') }, { timeout: 8000 })).toBeInTheDocument()
  }, 40000)

  it('una falla de la arquitectura deja visibles las demás secciones y se reintenta de forma independiente', async () => {
    const user = userEvent.setup()
    renderApp('/nueva-app/origen', { services: fastServices({ failures: [{ target: 'architecture', mode: 'once' }] }) })
    const group = await screen.findByRole('radiogroup', { name: esText('newapp.source.templatesLabel') })
    await user.click(within(group).getAllByRole('radio')[3]!)
    await user.click(screen.getByRole('button', { name: esText('newapp.source.generate') }))
    expect(await screen.findByText(esText('architecture.errorTitle'), {}, { timeout: 12000 })).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: esText('newapp.result.open') })).toBeInTheDocument()
    const panel = screen.getByText(esText('architecture.errorTitle')).closest<HTMLElement>('[role="alert"]')!
    await user.click(within(panel).getByRole('button', { name: esText('common.actions.retry') }))
    expect(await screen.findByRole('img', { name: /Diagrama de arquitectura de/ }, { timeout: 8000 })).toBeInTheDocument()
    expect(await screen.findByText(esText('cost.summaryTitle'))).toBeInTheDocument()
  }, 40000)

  it('el texto malicioso se muestra como texto y se escapa en el HTML generado', async () => {
    const user = userEvent.setup()
    const createObjectURL = vi.mocked(URL.createObjectURL)
    createObjectURL.mockClear()
    renderApp('/nueva-app/origen', { services: fastServices() })
    await user.click(await screen.findByRole('tab', { name: esText('newapp.source.customTab') }))
    const payload = '<img src=x onerror=alert(1)>'
    await fillValidForm(user, payload)
    await user.click(screen.getByRole('button', { name: esText('newapp.source.generate') }))
    await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.newAppResult') }, { timeout: 12000 })
    await user.click(await screen.findByRole('button', { name: esText('newapp.result.open') }))
    expect(document.querySelector('img[src="x"]')).toBeNull()
    expect((await screen.findAllByText(new RegExp(payload.replace(/[()]/g, '\\$&')))).length).toBeGreaterThan(0)
    const blob = createObjectURL.mock.calls[0]?.[0] as Blob
    const html = await new Promise<string>((resolve) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.readAsText(blob)
    })
    expect(html).not.toContain(payload)
    expect(html).toContain('&lt;img')
  }, 40000)

  it('cambiar la fuente borra el resultado anterior y repetir la misma fuente no vuelve a generar', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/nueva-app/origen', { services: fastServices() })
    const pick = async (index: number) => {
      const group = await screen.findByRole('radiogroup', { name: esText('newapp.source.templatesLabel') })
      await user.click(within(group).getAllByRole('radio')[index]!)
      await user.click(screen.getByRole('button', { name: esText('newapp.source.generate') }))
    }
    await pick(0)
    await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.newAppResult') }, { timeout: 12000 })
    const firstName = (await screen.findAllByRole('heading', { level: 3 }))[0]!.textContent

    // Otra plantilla: la generación vuelve a ejecutarse desde cero.
    await router.navigate('/nueva-app/origen')
    await pick(1)
    await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.newAppGeneration') })
    expect(screen.queryByRole('button', { name: esText('common.actions.continue') })).not.toBeInTheDocument()
    await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.newAppResult') }, { timeout: 12000 })
    await waitFor(async () => expect((await screen.findAllByRole('heading', { level: 3 }))[0]!.textContent).not.toBe(firstName))

    // La misma plantilla: la simulación completada se conserva y no se ejecuta otra vez.
    await router.navigate('/nueva-app/origen')
    await user.click(await screen.findByRole('button', { name: esText('newapp.source.generate') }))
    expect(await screen.findByRole('button', { name: esText('common.actions.continue') })).toBeInTheDocument()
  }, 50000)
  it('una falla del cálculo de costos se reintenta sin afectar la aplicación ni la arquitectura', async () => {
    const user = userEvent.setup()
    renderApp('/nueva-app/origen', { services: fastServices({ failures: [{ target: 'cost', mode: 'once' }] }) })
    const group = await screen.findByRole('radiogroup', { name: esText('newapp.source.templatesLabel') })
    await user.click(within(group).getAllByRole('radio')[5]!)
    await user.click(screen.getByRole('button', { name: esText('newapp.source.generate') }))
    expect(await screen.findByText(esText('cost.errorTitle'), {}, { timeout: 12000 })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /Diagrama de arquitectura de/ })).toBeInTheDocument()
    expect(await screen.findByRole('button', { name: esText('newapp.result.open') })).toBeInTheDocument()
    expect(screen.queryByText(/AWS no tiene una región en Chile/)).not.toBeInTheDocument()
    const panel = screen.getByText(esText('cost.errorTitle')).closest<HTMLElement>('[role="alert"]')!
    await user.click(within(panel).getByRole('button', { name: esText('common.actions.retry') }))
    expect(await screen.findByText(esText('cost.summaryTitle'))).toBeInTheDocument()
    // Ninguna región se presenta como región de Chile (Req 12.8).
    expect(screen.queryByText(/región de chile/i)).not.toBeInTheDocument()
  }, 40000)
  it('el resultado sin generación completada vuelve al origen', async () => {
    renderApp('/nueva-app/resultado')
    expect(await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.newAppSource') })).toBeInTheDocument()
  })
})






