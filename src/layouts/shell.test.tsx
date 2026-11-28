import { act, render, screen, within } from '@/test/render'
import userEvent from '@testing-library/user-event'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { tFor } from '@/test/localeFixtures'
import { matchMediaMock } from '@/test/matchMedia'
import { AppShell } from './AppShell'
import { MAIN_CONTENT_ID } from './SkipLink'
import { StepIndicator } from './StepIndicator'
import { WorkflowLayout } from './WorkflowLayout'
const esText = tFor('es')
const STEPS = ['shell.steps.modernization.application', 'shell.steps.modernization.assessment', 'shell.steps.modernization.report'] as const
function renderShell(width: number, route = '/') {
  const media = matchMediaMock(width)
  const router = createMemoryRouter(
    [
      {
        element: <AppShell />,
        children: [
          { path: '/', handle: { titleKey: 'shell.routeTitles.home' }, element: <h1 tabIndex={-1}>Pantalla de prueba</h1> },
          { path: '/modernizacion/aplicaciones', handle: { titleKey: 'shell.routeTitles.modernizationApplications' }, element: <h1 tabIndex={-1}>Aplicaciones</h1> },
        ],
      },
    ],
    { initialEntries: [route] },
  )
  return { media, router, ...render(<RouterProvider router={router} />) }
}
describe('AppShell (Task 4.7)', () => {
  it('tiene una sola región main, un banner y un pie', async () => {
    renderShell(1280)
    await screen.findByRole('heading', { level: 1 })
    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(screen.getAllByRole('banner')).toHaveLength(1)
    expect(screen.getAllByRole('contentinfo')).toHaveLength(1)
    expect(screen.getByRole('main')).toHaveAttribute('id', MAIN_CONTENT_ID)
  })
  it('el enlace de salto es el primer elemento enfocable y apunta al contenido principal', async () => {
    const user = userEvent.setup()
    renderShell(1280)
    await screen.findByRole('heading', { level: 1 })
    await user.tab()
    const skip = screen.getByRole('link', { name: esText('shell.skipToContent') })
    expect(skip).toHaveFocus()
    expect(skip).toHaveAttribute('href', `#${MAIN_CONTENT_ID}`)
    expect(document.getElementById(MAIN_CONTENT_ID)).toBe(screen.getByRole('main'))
  })
  it('desde 1024 px muestra la navegación inline y no el botón de menú', async () => {
    renderShell(1024)
    await screen.findByRole('heading', { level: 1 })
    expect(screen.getByRole('navigation', { name: esText('shell.nav.mainLabel') })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: esText('shell.nav.openMenu') })).toBeNull()
  })
  it.each([375, 768])('con %i px muestra el botón de menú y no la navegación inline', async (width) => {
    renderShell(width)
    await screen.findByRole('heading', { level: 1 })
    expect(screen.getByRole('button', { name: esText('shell.nav.openMenu') })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: esText('shell.nav.mainLabel') })).toBeNull()
  })
  it('cambia de variante al redimensionar sin recargar', async () => {
    const { media } = renderShell(375)
    await screen.findByRole('heading', { level: 1 })
    expect(screen.getByRole('button', { name: esText('shell.nav.openMenu') })).toBeInTheDocument()
    act(() => media.setWidth(1280))
    expect(screen.getByRole('navigation', { name: esText('shell.nav.mainLabel') })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: esText('shell.nav.openMenu') })).toBeNull()
  })
  it('el botón de menú tiene 44 px de objetivo táctil en móvil', async () => {
    renderShell(375)
    await screen.findByRole('heading', { level: 1 })
    expect(screen.getByRole('button', { name: esText('shell.nav.openMenu') })).toHaveClass('size-11')
  })
  it('el menú se abre y cierra con teclado y devuelve el foco al botón', async () => {
    const user = userEvent.setup()
    renderShell(375)
    await screen.findByRole('heading', { level: 1 })
    const button = screen.getByRole('button', { name: esText('shell.nav.openMenu') })
    button.focus()
    await user.keyboard('{Enter}')
    const dialog = await screen.findByRole('dialog', { name: esText('shell.nav.menuTitle') })
    expect(within(dialog).getAllByRole('link')).toHaveLength(3)
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(button).toHaveFocus()
  })
  it('el foco queda atrapado dentro del menú abierto', async () => {
    const user = userEvent.setup()
    renderShell(375)
    await screen.findByRole('heading', { level: 1 })
    await user.click(screen.getByRole('button', { name: esText('shell.nav.openMenu') }))
    const dialog = await screen.findByRole('dialog')
    for (let i = 0; i < 6; i++) {
      await user.tab()
      expect(dialog).toContainElement(document.activeElement as HTMLElement)
    }
  })
  it('navegar desde el menú cierra el menú y marca la página actual', async () => {
    const user = userEvent.setup()
    const { router } = renderShell(375)
    await screen.findByRole('heading', { level: 1 })
    await user.click(screen.getByRole('button', { name: esText('shell.nav.openMenu') }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('link', { name: esText('shell.nav.home') })).toHaveAttribute('aria-current', 'page')
    await user.click(within(dialog).getByRole('link', { name: esText('scenarios.modernization.navLabel') }))
    expect(router.state.location.pathname).toBe('/modernizacion/aplicaciones')
    expect(screen.queryByRole('dialog')).toBeNull()
  })
  it('la navegación inline marca aria-current en la ruta actual', async () => {
    renderShell(1280, '/modernizacion/aplicaciones')
    await screen.findByRole('heading', { level: 1 })
    const nav = screen.getByRole('navigation', { name: esText('shell.nav.mainLabel') })
    expect(within(nav).getByRole('link', { name: esText('scenarios.modernization.navLabel') })).toHaveAttribute('aria-current', 'page')
    expect(within(nav).getByRole('link', { name: esText('shell.nav.home') })).not.toHaveAttribute('aria-current')
  })
  it.each([375, 768, 1280])('sin violaciones axe a %i px', async (width) => {
    const { container } = renderShell(width)
    await screen.findByRole('heading', { level: 1 })
    expect(await axe(container)).toHaveNoViolations()
  })
  it('el menú abierto no tiene violaciones axe', async () => {
    const user = userEvent.setup()
    renderShell(375)
    await screen.findByRole('heading', { level: 1 })
    await user.click(screen.getByRole('button', { name: esText('shell.nav.openMenu') }))
    expect(await axe(await screen.findByRole('dialog'))).toHaveNoViolations()
  })
})
describe('StepIndicator', () => {
  it('muestra "Paso N de 3" y marca el paso actual con aria-current', () => {
    matchMediaMock(1280)
    render(<StepIndicator current={1} labelKeys={STEPS} />)
    expect(screen.getByText('Paso 2 de 3')).toBeInTheDocument()
    const current = screen.getAllByRole('listitem').filter((li) => li.getAttribute('aria-current') === 'step')
    expect(current).toHaveLength(1)
    expect(current[0]).toHaveTextContent('Evaluación')
    expect(screen.getByRole('navigation', { name: esText('shell.workflowProgress') })).toBeInTheDocument()
  })
  it('en móvil solo muestra el paso actual y en tablet muestra todos', () => {
    const media = matchMediaMock(375)
    const { rerender } = render(<StepIndicator current={2} labelKeys={STEPS} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByText('Paso 3 de 3')).toBeInTheDocument()
    act(() => media.setWidth(768))
    rerender(<StepIndicator current={2} labelKeys={STEPS} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(3)
  })
})
describe('WorkflowLayout', () => {
  it('muestra el indicador, el contenido y la acción de inicio', async () => {
    matchMediaMock(1280)
    const onReturnHome = vi.fn()
    const user = userEvent.setup()
    const { container } = render(
      <main>
        <WorkflowLayout currentStep={0} stepLabelKeys={STEPS} onReturnHome={onReturnHome}>
          <h1>Contenido</h1>
        </WorkflowLayout>
      </main>,
    )
    expect(screen.getByText('Paso 1 de 3')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Contenido' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: esText('shell.nav.backToStart') }))
    expect(onReturnHome).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('status')).toBeNull()
    expect(await axe(container)).toHaveNoViolations()
  })
  it('muestra el aviso de redirección desde props y se puede descartar', async () => {
    matchMediaMock(375)
    const user = userEvent.setup()
    const reason = 'workflow.redirect.noApplication' as const
    const message = esText(reason)
    const { container, rerender } = render(
      <main>
        <WorkflowLayout currentStep={0} stepLabelKeys={STEPS} onReturnHome={() => {}} redirectMessage={reason}>
          <h1>Contenido</h1>
        </WorkflowLayout>
      </main>,
    )
    expect(screen.getByRole('status')).toHaveTextContent(message)
    expect(await axe(container)).toHaveNoViolations()
    await user.click(screen.getByRole('button', { name: esText('common.actions.dismissNotice') }))
    expect(screen.queryByRole('status')).toBeNull()
    rerender(
      <main>
        <WorkflowLayout currentStep={0} stepLabelKeys={STEPS} onReturnHome={() => {}} redirectMessage="workflow.redirect.noSource">
          <h1>Contenido</h1>
        </WorkflowLayout>
      </main>,
    )
    expect(screen.getByRole('status')).toHaveTextContent(esText('workflow.redirect.noSource'))
  })
})
