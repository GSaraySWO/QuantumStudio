import { render, screen, setTestLocale } from '@/test/render'
import userEvent from '@testing-library/user-event'
import { assessmentSteps } from '@/domain/steps'
import { tFor } from '@/test/localeFixtures'
import { matchMediaMock } from '@/test/matchMedia'
import type { AssessmentResult, AssessmentStepId, SimulationState } from '@/types'
import { initialSimulationState } from '@/state'
import { SimulationScreen } from './SimulationScreen'

type S = SimulationState<AssessmentStepId, AssessmentResult>
const t = tFor('es')
const IDS: AssessmentStepId[] = assessmentSteps.map((step) => step.id)

function stateWith(statuses: ('pending' | 'in-progress' | 'completed' | 'failed')[], overrides: Partial<S> = {}): S {
  return {
    ...initialSimulationState<AssessmentStepId, AssessmentResult>(),
    runId: 1,
    status: 'running',
    steps: IDS.map((id, index) => ({ id, index, status: statuses[index] ?? 'pending' })),
    currentStepIndex: statuses.findIndex((s) => s === 'in-progress'),
    percent: 30,
    activityMessage: { key: 'activity.assessment.read-source-code.m2', params: { name: 'Core' } },
    ...overrides,
  }
}

const handlers = () => ({ onRetry: vi.fn(), onBack: vi.fn(), onContinue: vi.fn() })

describe('SimulationScreen', () => {
  it('muestra estados por texto, el paso actual y el mensaje de actividad', () => {
    matchMediaMock(375)
    render(<SimulationScreen state={stateWith(['completed', 'completed', 'in-progress'])} stepKind="assessment" {...handlers()} />)
    expect(screen.getAllByText(t('workflow.status.completed'))).toHaveLength(2)
    expect(screen.getByText(t('workflow.status.in-progress'))).toBeInTheDocument()
    expect(
      screen.getByText(t('workflow.simulation.currentStep', { position: 3, total: 8, label: t('workflow.assessment.steps.understand-architecture.name') })),
    ).toBeInTheDocument()
    expect(screen.getByText('Proceso para Core: código fuente…')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '30')
  })

  it.each(['es', 'en', 'pt-BR'] as const)('%s mantiene nombres accesibles para el progreso', (locale) => {
    setTestLocale(locale)
    matchMediaMock(1280)
    const { container } = render(<SimulationScreen state={stateWith(['in-progress'])} stepKind="assessment" {...handlers()} />)
    const translate = tFor(locale)
    expect(screen.getByRole('progressbar', { name: translate('workflow.simulation.progressBar') })).toHaveAttribute('aria-valuenow', '30')
    expect(screen.getByRole('list', { name: translate('workflow.simulation.stepList') })).toBeVisible()
    expect(container.textContent).not.toMatch(/simulaci[oó]n|simulaç[aã]o|simulation|mock|demostraci[oó]n|demonstraç[aã]o|demonstration/i)
  })

  it('en el paso en curso llama a scrollIntoView para mantenerlo visible', () => {
    matchMediaMock(375)
    const scroll = vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(() => {})
    render(<SimulationScreen state={stateWith(['completed', 'in-progress'])} stepKind="assessment" {...handlers()} />)
    expect(scroll).toHaveBeenCalled()
    scroll.mockRestore()
  })

  it('cambia la disposición por punto de corte', () => {
    matchMediaMock(375)
    const { container, unmount } = render(<SimulationScreen state={stateWith(['in-progress'])} stepKind="assessment" {...handlers()} />)
    expect(container.firstElementChild).toHaveAttribute('data-layout', 'mobile')
    unmount()
    matchMediaMock(1280)
    const desktop = render(<SimulationScreen state={stateWith(['in-progress'])} stepKind="assessment" {...handlers()} />)
    expect(desktop.container.firstElementChild).toHaveAttribute('data-layout', 'desktop')
  })

  it('el panel de error ofrece reintentar y volver', async () => {
    matchMediaMock(375)
    const h = handlers()
    const failed = stateWith(['completed', 'failed'], {
      status: 'failed',
      error: { code: 'SIMULATED_FAILURE', retryable: true },
    })
    render(<SimulationScreen state={failed} stepKind="assessment" {...h} />)
    await userEvent.click(screen.getByRole('button', { name: t('common.actions.retry') }))
    await userEvent.click(screen.getByRole('button', { name: t('common.actions.back') }))
    expect(h.onRetry).toHaveBeenCalledTimes(1)
    expect(h.onBack).toHaveBeenCalledTimes(1)
    expect(screen.getByText(t('errors.service.SIMULATED_FAILURE'))).toBeInTheDocument()
  })

  it('al completar muestra el panel con Continuar', async () => {
    matchMediaMock(375)
    const h = handlers()
    render(<SimulationScreen state={stateWith(IDS.map(() => 'completed' as const), { status: 'completed', percent: 100 })} stepKind="assessment" {...h} />)
    await userEvent.click(screen.getByRole('button', { name: t('common.actions.continue') }))
    expect(h.onContinue).toHaveBeenCalledTimes(1)
  })
})
