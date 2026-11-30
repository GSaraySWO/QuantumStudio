import { screen, within } from '@/test/render'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { tFor } from '@/test/localeFixtures'
import { matchMediaMock } from '@/test/matchMedia'
import { fastServices } from '@/test/fastServices'
import { renderApp } from '@/test/renderWithRouter'
const esText = tFor('es')

/** Accesibilidad de las pantallas reales en sus estados de carga, vacío, error y éxito (Req 18, 20.15). */
describe('Accesibilidad de las pantallas', () => {
  it.each([375, 1280])('catálogo cargado a %i px', async (width) => {
    matchMediaMock(width)
    const { container } = renderApp('/modernizacion/aplicaciones', { services: fastServices() })
    await screen.findByRole('radiogroup', { name: esText('modernization.catalog.listLabel') })
    if (width < 1024) expect(screen.queryByRole('table')).not.toBeInTheDocument()
    else expect(screen.getByRole('table')).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })

  it('catálogo cargando, vacío y con error', async () => {
    const loading = renderApp('/modernizacion/aplicaciones', { services: fastServices({ latencyMs: 200 }) })
    expect(await screen.findByRole('status', { busy: true })).toBeInTheDocument()
    expect(await axe(loading.container)).toHaveNoViolations()
    await screen.findByRole('radiogroup', { name: esText('modernization.catalog.listLabel') })
    await userEvent.type(screen.getByLabelText(esText('modernization.catalog.searchLabel')), 'zzzz-sin-resultados')
    await screen.findByText(esText('modernization.catalog.emptyTitle'))
    expect(await axe(loading.container)).toHaveNoViolations()
    loading.unmount()

    const failed = renderApp('/modernizacion/aplicaciones', { services: fastServices({ failures: [{ target: 'catalog', mode: 'always' }] }) })
    await screen.findByText(esText('modernization.catalog.errorTitle'))
    expect(await axe(failed.container)).toHaveNoViolations()
  })

  it('evaluación en curso, informe y panel de error', async () => {
    const user = userEvent.setup()
    const { container } = renderApp('/modernizacion/aplicaciones', {
      services: fastServices({ assessmentDurationMs: 3000 }),
    })
    await screen.findByRole('radiogroup', { name: esText('modernization.catalog.listLabel') })
    await user.click(screen.getAllByRole('radio')[0]!)
    await user.click(screen.getByRole('button', { name: new RegExp(esText('modernization.catalog.start')) }))
    await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.modernizationAssessment') })
    expect(await axe(container)).toHaveNoViolations()
    await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.modernizationReport') }, { timeout: 10000 })
    await screen.findByText(esText('modernization.report.placeholderTitle'))
    expect(await axe(container)).toHaveNoViolations()
  }, 30000)

  it('origen: plantillas y aviso de personalizados', async () => {
    const user = userEvent.setup()
    const { container } = renderApp('/nueva-app/origen', { services: fastServices() })
    const group = await screen.findByRole('radiogroup', { name: esText('newapp.source.templatesLabel') })
    await user.click(within(group).getAllByRole('radio')[0]!)
    expect(await axe(container)).toHaveNoViolations()
    await user.click(screen.getByRole('tab', { name: esText('newapp.source.customTab') }))
    expect(screen.getByRole('button', { name: esText('newapp.source.generate') })).toBeDisabled()
    expect(screen.getByText(esText('newapp.source.customComingSoonDescription'))).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  }, 30000)

  it('resultado completo de una plantilla', async () => {
    const user = userEvent.setup()
    const { container } = renderApp('/nueva-app/origen', { services: fastServices({ generationDurationMs: 2000 }) })
    const group = await screen.findByRole('radiogroup', { name: esText('newapp.source.templatesLabel') })
    await user.click(within(group).getAllByRole('radio')[4]!)
    await user.click(screen.getByRole('button', { name: esText('newapp.source.generate') }))
    await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.newAppGeneration') })
    expect(await axe(container)).toHaveNoViolations()
    await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.newAppResult') }, { timeout: 10000 })
    await screen.findByText(esText('cost.summaryTitle'), {}, { timeout: 10000 })
    await screen.findByTitle(esText('a11y.preview.title', { name: 'Tablero de Ventas' }))
    // jsdom no permite que axe entre al iframe de la vista previa; su contenido tiene su propia prueba.
    expect(await axe(container, { iframes: false })).toHaveNoViolations()
  }, 40000)
})


