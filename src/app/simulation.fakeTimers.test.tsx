import { act, render, screen } from '@/test/render'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { LiveAnnouncerProvider } from '@/app/providers/LiveAnnouncerProvider'
import { ServicesProvider } from '@/app/providers/ServicesProvider'
import { ROUTES } from '@/app/routes'
import { tFor } from '@/test/localeFixtures'
import AssessmentPage from '@/features/modernization/pages/AssessmentPage'
import GenerationPage from '@/features/newapp/pages/GenerationPage'
import { createMockServices } from '@/services/registry'
import { initialModernizationState, initialNewAppState, StudioStateProvider } from '@/state'
import { testAppName, testLegacyApps } from '@/test/legacyFixtures'
const esText = tFor('es')

/**
 * Simulaciones con temporizadores falsos y las duraciones por defecto (Req 5.9, 5.10, 9.10, 9.11, 15.11).
 * Las páginas se montan sin carga perezosa para que solo el reloj falso controle el tiempo.
 */
function renderSimulation(path: string, element: React.ReactNode, nextPath: string, services = createMockServices({ latencyMs: 0 })) {
  const router = createMemoryRouter(
    [
      { path, element },
      { path: nextPath, element: <h1>Siguiente</h1> },
      { path: '*', element: <h1>Otra</h1> },
    ],
    { initialEntries: [path] },
  )
  render(
    <ServicesProvider services={services}>
      <StudioStateProvider
        initialModernization={{ ...initialModernizationState(), selectedApplication: testLegacyApps[0]! }}
        initialNewApp={{ ...initialNewAppState(), source: { kind: 'template', templateId: 'crm' } }}
      >
        <LiveAnnouncerProvider>
          <RouterProvider router={router} />
        </LiveAnnouncerProvider>
      </StudioStateProvider>
    </ServicesProvider>,
  )
  return router
}

async function advance(ms: number) {
  await act(() => vi.advanceTimersByTimeAsync(ms))
}

function stepStatuses(): string[] {
  return Array.from(document.querySelectorAll('ol[aria-label] > li')).map((li) => li.getAttribute('data-status') ?? '')
}

describe('Simulaciones con temporizadores falsos', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('evaluación: 8 pasos en orden, mensajes por paso, entre 20 y 40 s y navegación antes de 2 s', async () => {
    const router = renderSimulation(ROUTES.modernization.assessment, <AssessmentPage />, ROUTES.modernization.report)
    const messages = new Set<string>()
    const order: number[] = []
    let elapsed = 0
    while (!stepStatuses().every((s) => s === 'completed') && elapsed < 45_000) {
      await advance(250)
      elapsed += 250
      const current = stepStatuses().indexOf('in-progress')
      if (current >= 0 && order.at(-1) !== current) order.push(current)
      const message = screen.getByRole('status', { name: esText('workflow.simulation.activityLabel') }).textContent
      if (message) messages.add(message)
    }
    expect(order).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
    expect(elapsed).toBeGreaterThanOrEqual(20_000)
    expect(elapsed).toBeLessThanOrEqual(40_000)
    expect(messages.size).toBeGreaterThanOrEqual(16)
    expect([...messages].some((m) => m.includes(testAppName(testLegacyApps[0]!)))).toBe(true)
    await advance(1999)
    expect(router.state.location.pathname).toBe(ROUTES.modernization.report)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('generación: 10 pasos en orden, entre 25 y 50 s y navegación antes de 2 s', async () => {
    const router = renderSimulation(ROUTES.newApp.generation, <GenerationPage />, ROUTES.newApp.result)
    const order: number[] = []
    let elapsed = 0
    while (!stepStatuses().every((s) => s === 'completed') && elapsed < 55_000) {
      await advance(250)
      elapsed += 250
      const current = stepStatuses().indexOf('in-progress')
      if (current >= 0 && order.at(-1) !== current) order.push(current)
    }
    expect(order).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
    expect(elapsed).toBeGreaterThanOrEqual(25_000)
    expect(elapsed).toBeLessThanOrEqual(50_000)
    await advance(1999)
    expect(router.state.location.pathname).toBe(ROUTES.newApp.result)
  })

  it('salir durante la evaluación aborta el trabajo y no emite más eventos', async () => {
    const services = createMockServices({ latencyMs: 0 })
    const original = services.modernization.runAssessment.bind(services.modernization)
    let signal: AbortSignal | undefined
    const events = vi.fn()
    services.modernization.runAssessment = (request, callbacks, options) => {
      signal = options?.signal
      return original(request, { onEvent: (event) => { events(event); callbacks.onEvent(event) } }, options)
    }
    const router = renderSimulation(ROUTES.modernization.assessment, <AssessmentPage />, ROUTES.modernization.report, services)
    await advance(5000)
    expect(stepStatuses()).toContain('in-progress')
    // La salida queda bloqueada hasta confirmar; al confirmar la página se desmonta y el trabajo se aborta.
    await act(async () => {
      void router.navigate('/otra')
    })
    expect(router.state.location.pathname).toBe(ROUTES.modernization.assessment)
    const confirm = screen.getByRole('button', { name: esText('workflow.leave.confirm') })
    await act(async () => {
      confirm.click()
    })
    await advance(0)
    expect(router.state.location.pathname).toBe('/otra')
    expect(signal?.aborted).toBe(true)
    const emitted = events.mock.calls.length
    await advance(60_000)
    expect(events.mock.calls.length).toBe(emitted)
    // Solo puede quedar el temporizador interno de jsdom para el foco, nunca uno del trabajo.
    expect(vi.getTimerCount()).toBeLessThanOrEqual(1)
  })
})



