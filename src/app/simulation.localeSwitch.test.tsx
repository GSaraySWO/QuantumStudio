/**
 * Un cambio de idioma no altera una simulación en curso (tarea 22.9, design 14.9, 20.3; Req 5.19, 9.19, 25.7 a 25.9,
 * 28.6; casos límite 12, 17 y 21). Tabla de rutas real de cada página, temporizadores falsos y cambio de idioma por
 * `LocaleProvider`. Los catálogos de prueba marcan `en` y `pt-BR` con un prefijo para ver el cambio de texto.
 */
import { act, render, screen } from '@testing-library/react'
import { useEffect } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { LiveAnnouncerProvider } from '@/app/providers/LiveAnnouncerProvider'
import { LocaleProvider } from '@/app/providers/LocaleProvider'
import { ServicesProvider } from '@/app/providers/ServicesProvider'
import { ThemeProvider } from '@/app/providers/ThemeProvider'
import { ROUTES } from '@/app/routes'
import AssessmentPage from '@/features/modernization/pages/AssessmentPage'
import GenerationPage from '@/features/newapp/pages/GenerationPage'
import { useLocale } from '@/hooks/useLocale'
import type { FailureRule, Services, StepEvent } from '@/services/contracts'
import { createMockServices } from '@/services/registry'
import { initialModernizationState, initialNewAppState, StudioStateProvider } from '@/state'
import { testLegacyApps } from '@/test/legacyFixtures'
import { createTestPreferences } from '@/test/preferencesFixtures'
import { pseudoCatalogs } from '@/test/pseudoCatalogs'
import type { Locale, MessageDescriptor } from '@/types'

type SetLocale = (locale: Locale) => void

function LocaleHandle({ onReady }: { onReady: (set: SetLocale) => void }) {
  const { setLocale } = useLocale()
  useEffect(() => onReady(setLocale), [onReady, setLocale])
  return null
}

interface Recorder {
  services: Services
  calls: () => number
  signals: AbortSignal[]
  activity: MessageDescriptor[]
}

function recordingServices(failures: FailureRule[] = []): Recorder {
  const services = createMockServices({ latencyMs: 0, failures })
  const activity: MessageDescriptor[] = []
  const signals: AbortSignal[] = []
  let calls = 0
  const wrap = <TStepId extends string>(onEvent: (event: StepEvent<TStepId>) => void) => (event: StepEvent<TStepId>) => {
    if ('activityMessage' in event) activity.push(event.activityMessage)
    onEvent(event)
  }
  const assessment = services.modernization.runAssessment.bind(services.modernization)
  services.modernization.runAssessment = (request, callbacks, options) => {
    calls += 1
    if (options?.signal) signals.push(options.signal)
    return assessment(request, { onEvent: wrap(callbacks.onEvent) }, options)
  }
  const generation = services.applicationGeneration.runGeneration.bind(services.applicationGeneration)
  services.applicationGeneration.runGeneration = (request, callbacks, options) => {
    calls += 1
    if (options?.signal) signals.push(options.signal)
    return generation(request, { onEvent: wrap(callbacks.onEvent) }, options)
  }
  return { services, calls: () => calls, signals, activity }
}

function renderFlow(kind: 'assessment' | 'generation', recorder: Recorder) {
  const path = kind === 'assessment' ? ROUTES.modernization.assessment : ROUTES.newApp.generation
  const next = kind === 'assessment' ? ROUTES.modernization.report : ROUTES.newApp.result
  const router = createMemoryRouter(
    [
      { path, element: kind === 'assessment' ? <AssessmentPage /> : <GenerationPage /> },
      { path: next, element: <h1>Siguiente</h1> },
    ],
    { initialEntries: [path] },
  )
  const prefs = createTestPreferences()
  let setLocale: SetLocale = () => {}
  render(
    <LocaleProvider initialLocale="es" store={prefs.store} catalogs={pseudoCatalogs()}>
      <ThemeProvider initialPreference="system" initialSystemPrefersDark={false} store={prefs.store}>
        <LiveAnnouncerProvider>
          <ServicesProvider services={recorder.services}>
            <StudioStateProvider
              initialModernization={{ ...initialModernizationState(), selectedApplication: testLegacyApps[0]! }}
              initialNewApp={{ ...initialNewAppState(), source: { kind: 'template', templateId: 'crm' } }}
            >
              <LocaleHandle onReady={(set) => (setLocale = set)} />
              <RouterProvider router={router} />
            </StudioStateProvider>
          </ServicesProvider>
        </LiveAnnouncerProvider>
      </ThemeProvider>
    </LocaleProvider>,
  )
  return { router, switchTo: (locale: Locale) => act(() => setLocale(locale)) }
}

async function advance(ms: number) {
  await act(() => vi.advanceTimersByTimeAsync(ms))
}

function snapshot() {
  const items = Array.from(document.querySelectorAll('ol[aria-label] > li'))
  return {
    statuses: items.map((li) => li.getAttribute('data-status')),
    current: items.findIndex((li) => li.getAttribute('aria-current') === 'step'),
    percent: screen.getByRole('progressbar').getAttribute('aria-valuenow'),
    timers: vi.getTimerCount(),
  }
}

const polite = () => document.querySelector('[data-testid="live-announcer"] [role="status"]')?.textContent ?? ''
const assertive = () => document.querySelector('[data-testid="live-announcer"] [role="alert"]')?.textContent ?? ''

/** Avanza hasta que el paso con índice `index` esté en curso. */
async function untilStep(index: number) {
  for (let i = 0; i < 400 && snapshot().current !== index; i += 1) await advance(100)
  expect(snapshot().current).toBe(index)
}

/** Avanza hasta completar y devuelve el tiempo falso transcurrido hasta la navegación. */
async function untilNavigated(router: ReturnType<typeof renderFlow>['router'], from: string) {
  let elapsed = 0
  while (router.state.location.pathname === from && elapsed < 60_000) {
    await advance(100)
    elapsed += 100
  }
  return elapsed
}

describe.each(['assessment', 'generation'] as const)('cambio de idioma durante la %s (tarea 22.9)', (kind) => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())
  const start = kind === 'assessment' ? ROUTES.modernization.assessment : ROUTES.newApp.generation
  const midStep = kind === 'assessment' ? 2 : 4

  it('no reinicia, no vuelve a llamar al servicio ni toca temporizadores, progreso o estados', async () => {
    const recorder = recordingServices()
    const { switchTo } = renderFlow(kind, recorder)
    await untilStep(midStep)
    const before = snapshot()
    const calls = recorder.calls()
    const announcedBefore = polite()
    for (const locale of ['en', 'pt-BR', 'es'] as const) {
      switchTo(locale)
      expect(snapshot()).toEqual(before)
      expect(recorder.calls()).toBe(calls)
      expect(recorder.signals.every((signal) => !signal.aborted)).toBe(true)
    }
    // Ningún anuncio anterior se repite por el cambio de idioma.
    expect(polite()).toBe(announcedBefore)
  })

  it('los anuncios nuevos usan el idioma nuevo y el texto visible cambia en el mismo render', async () => {
    const recorder = recordingServices()
    const { switchTo } = renderFlow(kind, recorder)
    await untilStep(1)
    const statusText = () => screen.getByRole('progressbar').closest('div')?.parentElement?.textContent ?? ''
    expect(statusText()).not.toContain('[en]')
    switchTo('en')
    expect(statusText()).toContain('[en]')
    expect(polite()).not.toContain('[en]')
    await untilStep(2)
    expect(polite()).toContain('[en]')
  })

  it('la secuencia de mensajes y la navegación automática coinciden con una ejecución sin cambios', async () => {
    const control = recordingServices()
    const first = renderFlow(kind, control)
    const controlTime = await untilNavigated(first.router, start)
    document.body.innerHTML = ''

    const switched = recordingServices()
    const second = renderFlow(kind, switched)
    await advance(1000)
    second.switchTo('pt-BR')
    await advance(1000)
    second.switchTo('en')
    const switchedTime = (await untilNavigated(second.router, start)) + 2000
    expect(switched.activity).toEqual(control.activity)
    expect(Math.abs(switchedTime - controlTime)).toBeLessThanOrEqual(100)
    expect(switched.calls()).toBe(1)
  })

  it('diez cambios rápidos dejan una sola ejecución y ninguna llamada adicional (caso límite 21)', async () => {
    const recorder = recordingServices()
    const { switchTo } = renderFlow(kind, recorder)
    await untilStep(1)
    const locales: Locale[] = ['en', 'pt-BR', 'es', 'en', 'pt-BR', 'es', 'en', 'pt-BR', 'en', 'es']
    for (const locale of locales) switchTo(locale)
    expect(recorder.calls()).toBe(1)
    expect(recorder.signals.filter((signal) => !signal.aborted)).toHaveLength(1)
  })
})

describe('un fallo sigue fallido tras cambiar de idioma y el reintento continúa desde el paso (casos límite 12 y 17)', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it.each([
    ['assessment', 'evaluate-rules', 4],
    ['generation', 'prepare-cloud-architecture', 9],
  ] as const)('%s: falla en %s', async (kind, stepId, index) => {
    const recorder = recordingServices([{ target: kind, stepId, mode: 'once' }])
    const { switchTo } = renderFlow(kind, recorder)
    for (let i = 0; i < 600 && !screen.queryByRole('button', { name: /Reintentar/ }); i += 1) await advance(100)
    const failed = snapshot()
    expect(failed.statuses[index]).toBe('failed')
    const errorEs = assertive()
    expect(errorEs).not.toBe('')
    const panelText = () => screen.getAllByRole('alert').map((el) => el.textContent).join(' ')
    const panelEs = panelText()
    switchTo('en')
    expect(snapshot()).toEqual(failed)
    expect(panelText()).not.toBe(panelEs)
    expect(panelText()).toContain('[en]')
    // El anuncio de error ya enviado no se repite.
    expect(assertive()).toBe(errorEs)
    await act(async () => {
      screen.getByRole('button', { name: /Reintentar/ }).click()
    })
    expect(recorder.calls()).toBe(2)
    await advance(200)
    expect(snapshot().statuses.slice(0, index)).toEqual(Array(index).fill('completed'))
  })
})
