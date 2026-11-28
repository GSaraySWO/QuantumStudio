import { render, screen } from '@/test/render'
import { RouterProvider, createMemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { StatePanel } from '@/components/common/StatePanel'
import { SelectField } from '@/components/form/SelectField'
import { TextArea } from '@/components/form/TextArea'
import { TextInput } from '@/components/form/TextInput'
import { SimulationView } from '@/components/simulation/SimulationView'
import { assessmentSteps } from '@/domain/steps'
import { tFor } from './localeFixtures'
import { useBreakpoint, type Breakpoint } from '@/hooks/useBreakpoint'
import { AppShell } from '@/layouts/AppShell'
import { WorkflowLayout } from '@/layouts/WorkflowLayout'
import type { AssessmentStepId, SimulationState } from '@/types'
import { matchMediaMock } from './matchMedia'
/** Task 4.8 (Req 14.1, 14.3, 14.9, 20.13): Mobile 375, Tablet 768, Desktop 1280. */
const VIEWPORTS: ReadonlyArray<readonly [string, number, Breakpoint]> = [
  ['Mobile', 375, 'mobile'],
  ['Tablet', 768, 'tablet'],
  ['Desktop', 1280, 'desktop'],
]
const t = tFor('es')
const ids: AssessmentStepId[] = assessmentSteps.map((step) => step.id)
const simulation: SimulationState<AssessmentStepId, null> = {
  runId: 1,
  status: 'running',
  steps: ids.map((id, index) => ({ id, index, status: index < 2 ? 'completed' : index === 2 ? 'in-progress' : 'pending' })),
  currentStepIndex: 2,
  percent: 35,
  activityMessage: { key: 'activity.assessment.understand-architecture.m1', params: { name: 'Core' } },
  error: null,
  result: null,
}
function Probe() {
  return <p data-testid="breakpoint">{useBreakpoint()}</p>
}
describe.each(VIEWPORTS)('Sistema de diseño en %s (%i px)', (_name, width, breakpoint) => {
  it('el hook de punto de corte selecciona la variante correcta', () => {
    matchMediaMock(width)
    render(<Probe />)
    expect(screen.getByTestId('breakpoint')).toHaveTextContent(breakpoint)
  })
  it('la carcasa renderiza navegación inline solo en escritorio y menú en el resto', async () => {
    matchMediaMock(width)
    const router = createMemoryRouter([{ element: <AppShell />, children: [{ path: '/', element: <h1>Hola</h1> }] }])
    const { container } = render(<RouterProvider router={router} />)
    await screen.findByRole('heading', { level: 1 })
    const inline = screen.queryByRole('navigation', { name: t('shell.nav.mainLabel') })
    const menu = screen.queryByRole('button', { name: t('shell.nav.openMenu') })
    if (breakpoint === 'desktop') {
      expect(inline).toBeInTheDocument()
      expect(menu).toBeNull()
    } else {
      expect(inline).toBeNull()
      expect(menu).toBeInTheDocument()
    }
    expect(await axe(container)).toHaveNoViolations()
  })
  it('el indicador de flujo muestra un paso en móvil y todos desde tablet', () => {
    matchMediaMock(width)
    render(<WorkflowLayout currentStep={1} stepLabelKeys={['shell.steps.newApp.source', 'shell.steps.newApp.generation', 'shell.steps.newApp.result']} onReturnHome={() => {}}>{null}</WorkflowLayout>)
    expect(screen.getAllByRole('listitem')).toHaveLength(breakpoint === 'mobile' ? 1 : 3)
    expect(screen.getByText('Paso 2 de 3')).toBeInTheDocument()
  })
  it('los paneles de estado son accesibles y conservan sus roles', async () => {
    matchMediaMock(width)
    const { container } = render(
      <>
        <StatePanel kind="loading" title="Cargando" />
        <StatePanel kind="empty" title="Sin resultados" />
        <StatePanel kind="error" title="Falló" onRetry={() => {}} />
        <StatePanel kind="success" title="Listo" />
      </>,
    )
    expect(screen.getAllByRole('status')).toHaveLength(3)
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: t('common.actions.retry') })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
  it('los controles de formulario conservan etiquetas, errores y objetivo táctil', async () => {
    matchMediaMock(width)
    const { container } = render(
      <form noValidate>
        <TextInput label="Nombre" required error="Obligatorio" />
        <TextArea label="Descripción" value="abc" maxLength={50} showCounter onChange={() => {}} />
        <SelectField label="Dominio" options={[{ value: 'a', label: 'A' }]} value="a" onValueChange={() => {}} />
      </form>,
    )
    expect(screen.getByRole('textbox', { name: /Nombre/ })).toHaveClass('min-h-11')
    expect(screen.getByRole('combobox', { name: 'Dominio' })).toHaveClass('min-h-11')
    expect(screen.getByRole('textbox', { name: 'Descripción' })).toHaveAccessibleDescription('')
    expect(await axe(container)).toHaveNoViolations()
  })
  it('los componentes de simulación muestran los 8 pasos y el progreso', async () => {
    matchMediaMock(width)
    const { container } = render(
      <SimulationView state={simulation} stepKind="assessment" onRetry={() => {}} onBack={() => {}} onContinue={() => {}} reducedMotion />,
    )
    expect(screen.getAllByRole('listitem')).toHaveLength(8)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '35')
    expect(await axe(container)).toHaveNoViolations()
  })
})
