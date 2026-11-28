import { render, screen, within } from '@/test/render'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { assessmentSteps, generationSteps } from '@/domain/steps'
import { tFor } from '@/test/localeFixtures'
import { matchMediaMock } from '@/test/matchMedia'
import type { AssessmentStepId, GenerationStepId, ServiceError, SimulationState, StepProgress, StepStatus } from '@/types'
import { ActivityMessage } from './ActivityMessage'
import { CompletionPanel } from './CompletionPanel'
import { ProgressSummary } from './ProgressSummary'
import { ProgressTimeline } from './ProgressTimeline'
import { SimulationErrorPanel } from './SimulationErrorPanel'
import { SimulationView } from './SimulationView'
function stepsFor<T extends string>(ids: T[], statuses: StepStatus[] = []): StepProgress<T>[] {
  return ids.map((id, index) => ({ id, index, status: statuses[index] ?? 'pending' }))
}
const t = tFor('es')
const assessmentIds: AssessmentStepId[] = assessmentSteps.map((step) => step.id)
const generationIds: GenerationStepId[] = generationSteps.map((step) => step.id)
const stepName = (kind: 'assessment' | 'generation', id: string) => t(`workflow.${kind}.steps.${id}.name` as 'workflow.assessment.steps.read-source-code.name')
const STATUS_TEXT: Record<StepStatus, string> = {
  pending: t('workflow.status.pending'),
  'in-progress': t('workflow.status.in-progress'),
  completed: t('workflow.status.completed'),
  failed: t('workflow.status.failed'),
}
const error: ServiceError = { code: 'SIMULATED_FAILURE', retryable: true, stepId: 'evaluate-rules' }
describe('ProgressSummary (Task 4.6)', () => {
  it('expone role progressbar con valores 0 a 100 y texto', async () => {
    const { container } = render(<ProgressSummary percent={42} />)
    const bar = screen.getByRole('progressbar', { name: t('workflow.simulation.progressBar') })
    expect(bar).toHaveAttribute('aria-valuenow', '42')
    expect(bar).toHaveAttribute('aria-valuemin', '0')
    expect(bar).toHaveAttribute('aria-valuemax', '100')
    expect(screen.getByText(t('workflow.simulation.percentValue', { percent: 42 }))).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
  it.each([
    [-5, '0'],
    [0, '0'],
    [100, '100'],
    [140, '100'],
    [33.6, '34'],
  ])('normaliza %s a %s', (input, expected) => {
    render(<ProgressSummary percent={input} />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', expected)
  })
})
describe('ProgressTimeline', () => {
  it('lista los 8 pasos de evaluación con texto de estado', () => {
    render(
      <ProgressTimeline steps={stepsFor(assessmentIds, ['completed', 'completed', 'in-progress'])} stepKind="assessment" reducedMotion />,
    )
    const items = within(screen.getByRole('list', { name: t('workflow.simulation.stepList') })).getAllByRole('listitem')
    expect(items).toHaveLength(8)
    expect(within(items[0]!).getByText(STATUS_TEXT.completed)).toBeInTheDocument()
    expect(within(items[2]!).getByText(STATUS_TEXT['in-progress'])).toBeInTheDocument()
    expect(within(items[3]!).getByText(STATUS_TEXT.pending)).toBeInTheDocument()
  })
  it('el mismo componente muestra los 10 pasos de generación sin cambios', () => {
    render(<ProgressTimeline steps={stepsFor(generationIds)} stepKind="generation" reducedMotion />)
    expect(screen.getAllByRole('listitem')).toHaveLength(10)
    expect(screen.getByText(stepName('generation', 'prepare-cloud-architecture'))).toBeInTheDocument()
  })
  it('cada uno de los cuatro estados se presenta como texto', () => {
    render(
      <ProgressTimeline
        steps={stepsFor(assessmentIds.slice(0, 4), ['completed', 'in-progress', 'failed', 'pending'])}
        stepKind="assessment"
        reducedMotion
      />,
    )
    for (const text of Object.values(STATUS_TEXT)) expect(screen.getByText(text)).toBeInTheDocument()
  })
  it('marca aria-current="step" solo en el paso en curso', () => {
    render(<ProgressTimeline steps={stepsFor(assessmentIds, ['completed', 'in-progress'])} stepKind="assessment" reducedMotion />)
    const current = screen.getAllByRole('listitem').filter((li) => li.getAttribute('aria-current') === 'step')
    expect(current).toHaveLength(1)
    expect(current[0]).toHaveTextContent(stepName('assessment', 'read-documentation'))
  })
  it('mantiene visible el paso actual dentro del contenedor con desplazamiento', () => {
    const scroll = vi.fn()
    Element.prototype.scrollIntoView = scroll
    const { rerender } = render(<ProgressTimeline steps={stepsFor(assessmentIds, ['in-progress'])} stepKind="assessment" reducedMotion={false} />)
    rerender(<ProgressTimeline steps={stepsFor(assessmentIds, ['completed', 'completed', 'completed', 'in-progress'])} stepKind="assessment" reducedMotion={false} />)
    expect(scroll).toHaveBeenLastCalledWith({ block: 'nearest', behavior: 'smooth' })
    expect(screen.getByRole('list').parentElement).toHaveClass('overflow-y-auto')
  })
  it('movimiento reducido: sin giro ni transiciones y desplazamiento inmediato', () => {
    const scroll = vi.fn()
    Element.prototype.scrollIntoView = scroll
    const { container, rerender } = render(<ProgressTimeline steps={stepsFor(assessmentIds, ['in-progress'])} stepKind="assessment" reducedMotion />)
    expect(container.querySelector('.animate-spin')).toBeNull()
    expect(container.querySelector('li')?.className).not.toContain('transition-colors')
    expect(scroll).toHaveBeenLastCalledWith({ block: 'nearest', behavior: 'auto' })
    rerender(<ProgressTimeline steps={stepsFor(assessmentIds, ['in-progress'])} stepKind="assessment" reducedMotion={false} />)
    expect(container.querySelector('.animate-spin')).not.toBeNull()
  })
  it('sin la prop, sigue la preferencia del sistema', () => {
    matchMediaMock(1024, { reducedMotion: true })
    const { container } = render(<ProgressTimeline steps={stepsFor(assessmentIds, ['in-progress'])} stepKind="assessment" />)
    expect(container.querySelector('.animate-spin')).toBeNull()
  })
  it('sin violaciones axe', async () => {
    const { container } = render(
      <ProgressTimeline steps={stepsFor(generationIds, ['completed', 'in-progress', 'failed'])} stepKind="generation" reducedMotion />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
describe('ActivityMessage', () => {
  it('es una región cortés que siempre existe y actualiza su texto', () => {
    const { rerender } = render(<ActivityMessage message={null} />)
    const region = screen.getByRole('status')
    expect(region).toHaveAttribute('aria-live', 'polite')
    expect(region).toBeEmptyDOMElement()
    rerender(<ActivityMessage message={{ key: 'activity.assessment.read-source-code.m1', params: { name: 'Core' } }} />)
    expect(screen.getByRole('status')).toHaveTextContent('Leyendo el código fuente de Core…')
  })
})
describe('SimulationErrorPanel', () => {
  it('muestra mensaje, paso fallido y controles Reintentar y Volver', async () => {
    const onRetry = vi.fn()
    const onBack = vi.fn()
    const user = userEvent.setup()
    const { container } = render(<SimulationErrorPanel error={error} failedStepLabel="Evaluación de reglas" onRetry={onRetry} onBack={onBack} />)
    expect(screen.getByRole('alert')).toHaveTextContent(t('errors.service.SIMULATED_FAILURE'))
    expect(screen.getByText('Paso con error: Evaluación de reglas')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: t('common.actions.retry') }))
    await user.click(screen.getByRole('button', { name: t('common.actions.back') }))
    expect(onRetry).toHaveBeenCalledTimes(1)
    expect(onBack).toHaveBeenCalledTimes(1)
    expect(await axe(container)).toHaveNoViolations()
  })
  it('un error no reintentable oculta Reintentar y conserva Volver', () => {
    render(<SimulationErrorPanel error={{ ...error, retryable: false }} onRetry={() => {}} onBack={() => {}} />)
    expect(screen.queryByRole('button', { name: t('common.actions.retry') })).toBeNull()
    expect(screen.getByRole('button', { name: t('common.actions.back') })).toBeInTheDocument()
  })
})
describe('CompletionPanel', () => {
  it('es un estado de éxito con control Continuar', async () => {
    const onContinue = vi.fn()
    const user = userEvent.setup()
    const { container } = render(<CompletionPanel onContinue={onContinue} description="Puede ver el informe." />)
    expect(screen.getByRole('status')).toHaveTextContent(t('workflow.simulation.completedTitle'))
    await user.click(screen.getByRole('button', { name: t('common.actions.continue') }))
    expect(onContinue).toHaveBeenCalledTimes(1)
    expect(await axe(container)).toHaveNoViolations()
  })
})
describe('SimulationView', () => {
  function state<T extends string>(ids: T[], patch: Partial<SimulationState<T, null>> = {}): SimulationState<T, null> {
    return {
      runId: 1,
      status: 'running',
      steps: stepsFor(ids, ['completed', 'in-progress']),
      currentStepIndex: 1,
      percent: 25,
      activityMessage: { key: 'activity.assessment.evaluate-dependencies.m1', params: { name: 'Core' } },
      error: null,
      result: null,
      ...patch,
    }
  }
  const noop = () => {}
  it('en ejecución muestra porcentaje, actividad y pasos, sin paneles finales', async () => {
    const { container } = render(<SimulationView state={state(assessmentIds)} stepKind="assessment" onRetry={noop} onBack={noop} onContinue={noop} reducedMotion />)
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '25')
    expect(screen.getByText('Evaluando las dependencias tecnológicas de Core…')).toBeInTheDocument()
    expect(screen.getByText(t('workflow.simulationStatus.running'))).toBeInTheDocument()
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.queryByRole('button')).toBeNull()
    expect(await axe(container)).toHaveNoViolations()
  })
  it('fallida muestra el panel de error con el paso que falló', () => {
    const failed = state(generationIds, {
      status: 'failed',
      steps: stepsFor(generationIds, ['completed', 'failed']),
      error,
      activityMessage: null,
    })
    render(<SimulationView state={failed} stepKind="generation" onRetry={noop} onBack={noop} onContinue={noop} reducedMotion />)
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.getByText(`Paso con error: ${stepName('generation', 'define-architecture')}`)).toBeInTheDocument()
  })
  it('completada muestra Continuar y deja de anunciar actividad', () => {
    const done = state(assessmentIds, { status: 'completed', percent: 100, steps: stepsFor(assessmentIds, assessmentIds.map(() => 'completed' as const)) })
    render(<SimulationView state={done} stepKind="assessment" onRetry={noop} onBack={noop} onContinue={noop} reducedMotion />)
    expect(screen.getByRole('button', { name: t('common.actions.continue') })).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')
    expect(screen.queryByText('Evaluando las dependencias tecnológicas de Core…')).toBeNull()
  })
})
