import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { generateArchitecture } from '@/domain/architecture'
import { calculateCostComparison } from '@/domain/cost'
import { assessmentSteps, generationSteps } from '@/domain/steps'
import { legacyApplications } from '@/mocks/data/legacyApplications'
import { applicationTemplates } from '@/mocks/data/templates'
import { tFor } from '@/test/localeFixtures'
import { createMockServices } from '@/services/registry'
import type { MockServiceConfig, Services, StepEvent } from '@/services/contracts'
import type { ApplicationSource, ArchitectureDefinition, AssessmentResult, AssessmentStepId, GenerationStepId, ServiceError, TemplateId } from '@/types'

const FIXED_NOW = new Date('2026-01-15T12:00:00.000Z')
const TEMPLATE_IDS = applicationTemplates.map((t) => t.id)
const customSource = (name = 'Portal <Beta> & "Cía"'): ApplicationSource => ({
  kind: 'custom',
  requirements: {
    name,
    description: 'Una descripción suficientemente larga para la aplicación.',
    domain: 'retail',
    objectives: ['Reducir tiempos de atención'],
    features: ['Chatbot de ayuda', 'Adjuntar documentos'],
    userTypes: ['Cliente', 'Agente'],
  },
})
const template = (templateId: TemplateId): ApplicationSource => ({ kind: 'template', templateId })

function make(config: Partial<MockServiceConfig> = {}): Services {
  return createMockServices({ latencyMs: 100, assessmentDurationMs: 8000, generationDurationMs: 10_000, now: () => FIXED_NOW, ...config })
}

type Settled<T> = { ok: true; value: T } | { ok: false; error: ServiceError }
async function settle<T>(promise: Promise<T>, ms: number): Promise<Settled<T>> {
  const outcome = promise.then(
    (value): Settled<T> => ({ ok: true, value }),
    (error: unknown): Settled<T> => ({ ok: false, error: error as ServiceError }),
  )
  await vi.advanceTimersByTimeAsync(ms)
  return outcome
}
function expectOk<T>(result: Settled<T>): T {
  if (!result.ok) throw new Error(`se esperaba éxito, falló con ${result.error.code}`)
  return result.value
}
function expectError(result: Settled<unknown>): ServiceError {
  if (result.ok) throw new Error('se esperaba un error')
  expect(typeof result.error.code).toBe('string')
  // Sin texto resuelto: la presentación traduce el código (Req 25.5).
  expect(result.error).not.toHaveProperty('message')
  expect(tFor('es').error(result.error).length).toBeGreaterThan(0)
  expect(result.error).not.toBeInstanceOf(Error)
  return result.error
}

beforeAll(async () => {
  // Precarga el chunk del módulo HTML: con temporizadores falsos no se debe esperar a la carga real.
  await import('@/domain/html/generateApplicationHtml')
})
beforeEach(() => vi.useFakeTimers())
afterEach(() => {
  vi.clearAllTimers()
  vi.useRealTimers()
})

describe('mockModernizationService (9.4)', () => {
  it('lista las 15 aplicaciones heredadas tras la latencia y devuelve copias', async () => {
    const services = make()
    const promise = services.modernization.listLegacyApplications()
    expect(promise).toBeInstanceOf(Promise)
    const apps = expectOk(await settle(promise, 100))
    expect(apps).toEqual(legacyApplications)
    apps[0]!.version = 'mutado'
    const again = expectOk(await settle(services.modernization.listLegacyApplications(), 100))
    expect(again[0]?.version).toBe(legacyApplications[0]?.version)
  })

  it('el fallo del catálogo es un ServiceError reintentable; once se recupera, always no', async () => {
    const once = make({ failures: [{ target: 'catalog', mode: 'once' }] })
    const error = expectError(await settle(once.modernization.listLegacyApplications(), 100))
    expect(error).toMatchObject({ code: 'SIMULATED_FAILURE', retryable: true })
    expectOk(await settle(once.modernization.listLegacyApplications(), 100))
    const always = make({ failures: [{ target: 'catalog', mode: 'always' }] })
    expectError(await settle(always.modernization.listLegacyApplications(), 100))
    expectError(await settle(always.modernization.listLegacyApplications(), 100))
  })

  it('cancela con ABORTED y sin temporizadores', async () => {
    const services = make()
    const controller = new AbortController()
    const promise = services.modernization.listLegacyApplications({ signal: controller.signal })
    const outcome = settle(promise, 0)
    controller.abort()
    expect(expectError(await outcome).code).toBe('ABORTED')
    expect(vi.getTimerCount()).toBe(0)
  })

  const app = legacyApplications[0]!
  function runAssessment(services: Services, extra: { resumeFromStepIndex?: number } = {}) {
    const events: StepEvent<AssessmentStepId>[] = []
    const promise = services.modernization.runAssessment({ application: app, runId: 7, ...extra }, { onEvent: (e) => events.push(e) })
    return { events, promise }
  }

  it('ejecuta los 8 pasos en orden y devuelve el resultado con el reloj inyectado', async () => {
    const { events, promise } = runAssessment(make())
    const result = expectOk(await settle(promise, 8000))
    expect(events.filter((e) => e.type === 'step-started').map((e) => e.stepId)).toEqual(assessmentSteps.map((s) => s.id))
    expect(events.every((e) => e.runId === 7)).toBe(true)
    expect(result).toEqual<AssessmentResult>({
      assessmentId: `assessment:${app.id}:1`,
      applicationId: app.id,
      applicationName: { key: app.nameKey },
      status: 'completed',
      startedAt: FIXED_NOW.toISOString(),
      completedAt: new Date(FIXED_NOW.getTime() + 8000).toISOString(),
      durationMs: 8000,
    })
  })

  it('el orden de eventos es started, activity y completed por paso; los mensajes citan la aplicación', async () => {
    const { events, promise } = runAssessment(make())
    expectOk(await settle(promise, 8000))
    expect(events.map((e) => e.type)).toEqual(assessmentSteps.flatMap(() => ['step-started', 'activity', 'step-completed']))
    events.forEach((e) => {
      if ('activityMessage' in e) {
        expect(e.activityMessage.params?.name).toEqual({ key: app.nameKey })
        expect(tFor('es').message(e.activityMessage)).toContain(tFor('es')(app.nameKey))
      }
    })
  })

  it('el fallo de un paso emite step-failed y rechaza con su stepId; reanudar repite solo ese paso', async () => {
    const services = make({ failures: [{ target: 'assessment', stepId: 'identify-technical-debt', mode: 'once' }] })
    const first = runAssessment(services)
    const error = expectError(await settle(first.promise, 8000))
    expect(error).toMatchObject({ code: 'SIMULATED_FAILURE', stepId: 'identify-technical-debt', retryable: true })
    expect(first.events.at(-1)).toMatchObject({ type: 'step-failed', stepIndex: 5 })
    const retry = runAssessment(services, { resumeFromStepIndex: 5 })
    expectOk(await settle(retry.promise, 8000))
    expect(retry.events.filter((e) => e.type === 'step-started').map((e) => e.stepId)).toEqual(assessmentSteps.slice(5).map((s) => s.id))
  })

  it('speedFactor 2 reduce a la mitad la duración', async () => {
    const { promise } = runAssessment(make({ speedFactor: 2 }))
    const result = expectOk(await settle(promise, 4000))
    expect(result.durationMs).toBe(4000)
  })

  it('rechaza solicitudes inválidas con VALIDATION y no emite eventos', async () => {
    const services = make()
    const events: unknown[] = []
    const bad = { application: undefined, runId: 1 } as unknown as Parameters<Services['modernization']['runAssessment']>[0]
    const error = expectError(await settle(services.modernization.runAssessment(bad, { onEvent: (e) => events.push(e) }), 0))
    expect(error).toMatchObject({ code: 'VALIDATION', retryable: false })
    expect(events).toHaveLength(0)
  })

  it('cancelar durante la evaluación rechaza con ABORTED, no emite step-failed y limpia temporizadores', async () => {
    const controller = new AbortController()
    const events: StepEvent<AssessmentStepId>[] = []
    const promise = make().modernization.runAssessment({ application: app, runId: 1 }, { onEvent: (e) => events.push(e) }, { signal: controller.signal })
    const outcome = settle(promise, 3000)
    await vi.advanceTimersByTimeAsync(0)
    controller.abort()
    expect(expectError(await outcome).code).toBe('ABORTED')
    const count = events.length
    await vi.advanceTimersByTimeAsync(20_000)
    expect(events).toHaveLength(count)
    expect(events.some((e) => e.type === 'step-failed')).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })
})

describe('mockApplicationGenerationService (9.5)', () => {
  it('lista las 8 plantillas y devuelve copias', async () => {
    const services = make()
    const templates = expectOk(await settle(services.applicationGeneration.listTemplates(), 100))
    expect(templates.map((t) => t.id)).toEqual(TEMPLATE_IDS)
    expect(templates).toHaveLength(8)
    templates[0]!.iconKey = 'mutado'
    expect(applicationTemplates[0]?.iconKey).not.toBe('mutado')
  })

  it.each([...TEMPLATE_IDS.map((id) => [id, template(id)] as const), ['custom', customSource()] as const])('runGeneration con la fuente %s completa los 10 pasos', async (_name, source) => {
    const services = make()
    const events: StepEvent<GenerationStepId>[] = []
    const promise = services.applicationGeneration.runGeneration({ source, runId: 3 }, { onEvent: (e) => events.push(e) })
    const result = expectOk(await settle(promise, 10_000))
    expect(events.filter((e) => e.type === 'step-completed')).toHaveLength(10)
    expect(events.filter((e) => e.type === 'step-started').map((e) => e.stepId)).toEqual(generationSteps.map((s) => s.id))
    expect(result.sourceKey).toMatch(source.kind === 'template' ? new RegExp(`^template:${source.templateId}$`) : /^custom:/)
    expect(result.durationMs).toBe(10_000)
    events.forEach((e) => {
      if ('activityMessage' in e) expect(e.activityMessage.params?.name).toEqual(result.applicationName)
    })
  })

  it('runGeneration puede fallar en un paso y reanudar', async () => {
    const services = make({ failures: [{ target: 'generation', stepId: 'validate-functionality', mode: 'once' }] })
    const run = (resume?: number) => {
      const events: StepEvent<GenerationStepId>[] = []
      return { events, promise: services.applicationGeneration.runGeneration({ source: template('crm'), runId: 1, resumeFromStepIndex: resume }, { onEvent: (e) => events.push(e) }) }
    }
    const first = run()
    expect(expectError(await settle(first.promise, 10_000)).stepId).toBe('validate-functionality')
    const second = run(7)
    expectOk(await settle(second.promise, 10_000))
    expect(second.events.filter((e) => e.type === 'step-started').map((e) => e.stepId)).toEqual(['validate-functionality', 'generate-application', 'prepare-cloud-architecture'])
  })

  it('distingue plantilla inexistente (NOT_FOUND) de fuente inválida (VALIDATION)', async () => {
    const services = make()
    const noop = { onEvent: () => {} }
    const missing = { kind: 'template', templateId: 'nope' } as unknown as ApplicationSource
    const invalidCustom: ApplicationSource = { kind: 'custom', requirements: { ...(customSource() as Extract<ApplicationSource, { kind: 'custom' }>).requirements, name: '' } }
    expect(expectError(await settle(services.applicationGeneration.runGeneration({ source: missing, runId: 1 }, noop), 0)).code).toBe('NOT_FOUND')
    expect(expectError(await settle(services.applicationGeneration.runGeneration({ source: invalidCustom, runId: 1 }, noop), 0)).code).toBe('VALIDATION')
    expect(expectError(await settle(services.applicationGeneration.generateApplication(missing), 100)).code).toBe('NOT_FOUND')
    expect(expectError(await settle(services.applicationGeneration.generateApplication(invalidCustom), 100)).code).toBe('VALIDATION')
    expect(expectError(await settle(services.applicationGeneration.generateArchitecture(missing), 100)).code).toBe('NOT_FOUND')
    expect(expectError(await settle(services.applicationGeneration.generateArchitecture(invalidCustom), 100)).code).toBe('VALIDATION')
    const nothing = null as unknown as ApplicationSource
    expect(expectError(await settle(services.applicationGeneration.generateApplication(nothing), 100)).code).toBe('VALIDATION')
  })

  describe('generateApplication', () => {
    it.each([...TEMPLATE_IDS.map((id) => [id, template(id)] as const), ['custom', customSource()] as const])('genera HTML autocontenido para %s', async (_name, source) => {
      const app = expectOk(await settle(make().applicationGeneration.generateApplication(source), 100))
      expect(app.html.startsWith('<!doctype html>')).toBe(true)
      expect(app.sourceKind).toBe(source.kind)
      expect(app.viewNames.length).toBeGreaterThanOrEqual(3)
      expect(app.filename).toMatch(/^[a-z0-9-]+\.html$/)
      expect(app.sizeBytes).toBe(new TextEncoder().encode(app.html).length)
      expect(app.id).toBe(`app:${app.sourceKey}`)
      expect(app.generatorVersion).toBeTruthy()
      if (source.kind === 'custom') expect(app.html).toMatch(/Content-Security-Policy" content="default-src (?:'|&#39;|&#x27;)none/)
      else expect(app.demoUrl).toMatch(/^\/qsd\/\d{2}_[a-z_]+\.html$/)
      expect(app.html).not.toMatch(/<script[^>]+src=|https?:\/\/|<link[^>]/i)
    })

    it('plantilla: usa el demo estático y el nombre del catálogo', async () => {
      for (const t of applicationTemplates) {
        const app = expectOk(await settle(make().applicationGeneration.generateApplication(template(t.id)), 100))
        expect(app.name).toBe(tFor('es')(t.nameKey))
        expect(app.description).toBe(tFor('es')(t.descriptionKey))
        expect(app.sourceKey).toBe(`template:${t.id}`)
      }
    })

    it('es determinista y escapa el texto del usuario', async () => {
      const a = expectOk(await settle(make().applicationGeneration.generateApplication(customSource()), 100))
      const b = expectOk(await settle(make({ seed: 99 }).applicationGeneration.generateApplication(customSource()), 100))
      expect(a).toEqual(b)
      expect(a.html).not.toContain('<Beta>')
      expect(a.html).toContain('&lt;Beta&gt;')
      const hostile = expectOk(await settle(make().applicationGeneration.generateApplication(customSource('Portal </script><script>alert(1)</script>')), 100))
      expect(hostile.html).not.toContain('<script>alert(1)')
    })

    it('nombres distintos producen archivos y claves distintas', async () => {
      const a = expectOk(await settle(make().applicationGeneration.generateApplication(customSource('Alfa')), 100))
      const b = expectOk(await settle(make().applicationGeneration.generateApplication(customSource('Beta')), 100))
      expect(a.sourceKey).not.toBe(b.sourceKey)
      expect(a.filename).toBe('alfa.html')
      expect(b.filename).toBe('beta.html')
    })
  })

  describe('generateArchitecture', () => {
    it.each([...TEMPLATE_IDS.map((id) => [id, template(id)] as const), ['custom', customSource()] as const])('devuelve la arquitectura del dominio para %s', async (_name, source) => {
      const architecture = expectOk(await settle(make().applicationGeneration.generateArchitecture(source), 100))
      expect(architecture).toEqual(generateArchitecture(source))
      expect(architecture.isSimulatedProposal).toBe(true)
    })

    it('es determinista', async () => {
      const a = expectOk(await settle(make().applicationGeneration.generateArchitecture(template('crm')), 100))
      const b = expectOk(await settle(make({ seed: 5 }).applicationGeneration.generateArchitecture(template('crm')), 100))
      expect(a).toEqual(b)
      expect(a.services.map((s) => s.id)).toEqual(expect.arrayContaining(['cognito', 'bedrock', 'rds']))
    })
  })

  it('los destinos de fallo templates, html y architecture son independientes', async () => {
    for (const target of ['templates', 'html', 'architecture'] as const) {
      const { applicationGeneration } = make({ failures: [{ target, mode: 'always' }] })
      const calls: Record<string, () => Promise<Settled<unknown>>> = {
        templates: () => settle(applicationGeneration.listTemplates(), 100),
        html: () => settle(applicationGeneration.generateApplication(template('crm')), 100),
        architecture: () => settle(applicationGeneration.generateArchitecture(template('crm')), 100),
      }
      for (const [name, call] of Object.entries(calls)) {
        const result = await call()
        if (name === target) expect(expectError(result)).toMatchObject({ code: 'SIMULATED_FAILURE', retryable: true })
        else expectOk(result)
      }
    }
  })

  it('el destino generation no afecta a templates, html ni architecture', async () => {
    const { applicationGeneration } = make({ failures: [{ target: 'generation', mode: 'always' }] })
    expectOk(await settle(applicationGeneration.listTemplates(), 100))
    expectOk(await settle(applicationGeneration.generateApplication(template('crm')), 100))
    expectOk(await settle(applicationGeneration.generateArchitecture(template('crm')), 100))
    const noop = { onEvent: () => {} }
    expectError(await settle(applicationGeneration.runGeneration({ source: template('crm'), runId: 1 }, noop), 10_000))
  })

  it('cancela cada operación con ABORTED', async () => {
    const { applicationGeneration } = make()
    const ops: ((signal: AbortSignal) => Promise<unknown>)[] = [
      (signal) => applicationGeneration.listTemplates({ signal }),
      (signal) => applicationGeneration.generateApplication(template('crm'), { signal }),
      (signal) => applicationGeneration.generateArchitecture(template('crm'), { signal }),
      (signal) => applicationGeneration.runGeneration({ source: template('crm'), runId: 1 }, { onEvent: () => {} }, { signal }),
    ]
    for (const op of ops) {
      const controller = new AbortController()
      const outcome = settle(op(controller.signal), 10)
      controller.abort()
      expect(expectError(await outcome).code).toBe('ABORTED')
      expect(vi.getTimerCount()).toBe(0)
    }
  })
})

describe('mockReportService (9.6)', () => {
  const result: AssessmentResult = {
    assessmentId: 'assessment:legacy-01:1',
    applicationId: 'legacy-01',
    applicationName: { key: 'modernization.catalog.apps.legacy-01.name' },
    status: 'completed',
    startedAt: '2026-01-15T11:59:00.000Z',
    completedAt: '2026-01-15T11:59:30.000Z',
    durationMs: 30_000,
  }

  it('devuelve los metadatos con identificador derivado, reloj inyectado y etiqueta del motor', async () => {
    const report = expectOk(await settle(make({ seed: 4 }).report.getReportMetadata(result), 100))
    expect(report).toEqual({
      reportId: 'report:assessment:legacy-01:1:4',
      assessmentId: result.assessmentId,
      applicationName: result.applicationName,
      status: 'completed',
      generatedAt: FIXED_NOW.toISOString(),
      durationMs: 30_000,
      engine: 'simulated',
      isSimulated: true,
    })
    expect(tFor('es')(`modernization.report.engine.${report.engine}`)).toBe('Motor de evaluación simulado')
  })

  it('es determinista con un reloj fijo y cambia con la semilla', async () => {
    const a = expectOk(await settle(make().report.getReportMetadata(result), 100))
    const b = expectOk(await settle(make().report.getReportMetadata(result), 100))
    const c = expectOk(await settle(make({ seed: 2 }).report.getReportMetadata(result), 100))
    expect(a).toEqual(b)
    expect(c.reportId).not.toBe(a.reportId)
  })

  it('rechaza resultados inválidos con VALIDATION', async () => {
    const services = make()
    for (const bad of [null, { ...result, assessmentId: '' }, { ...result, applicationName: '  ' }, { ...result, durationMs: -1 }]) {
      const error = expectError(await settle(services.report.getReportMetadata(bad as unknown as AssessmentResult), 100))
      expect(error.code).toBe('VALIDATION')
    }
  })

  it('soporta fallo configurado y cancelación', async () => {
    const failing = make({ failures: [{ target: 'report', mode: 'once' }] })
    expectError(await settle(failing.report.getReportMetadata(result), 100))
    expectOk(await settle(failing.report.getReportMetadata(result), 100))
    const controller = new AbortController()
    const outcome = settle(make().report.getReportMetadata(result, { signal: controller.signal }), 10)
    controller.abort()
    expect(expectError(await outcome).code).toBe('ABORTED')
  })
})

describe('mockCostEstimationService (9.6)', () => {
  const architectureOf = (id: TemplateId): ArchitectureDefinition => generateArchitecture(template(id))

  it.each(TEMPLATE_IDS)('plantilla %s: usa calculateCostComparison y los totales son la suma de las filas', async (id) => {
    const architecture = architectureOf(id)
    const cost = expectOk(await settle(make().costEstimation.estimateRegionalCosts(architecture), 100))
    expect(cost).toEqual(calculateCostComparison(architecture))
    cost.regions.forEach((r, i) => {
      const region = i === 0 ? 'sa-east-1' : 'us-east-1'
      expect(r.totalCents).toBe(cost.rows.reduce((s, row) => s + row.amountCents[region], 0))
    })
    expect(cost.metadata.isIllustrative).toBe(true)
    expect(cost.rows.map((r) => r.serviceId)).toEqual(architecture.services.map((s) => s.id))
  })

  it('es determinista y no depende de la semilla', async () => {
    const architecture = architectureOf('documents')
    const a = expectOk(await settle(make().costEstimation.estimateRegionalCosts(architecture), 100))
    const b = expectOk(await settle(make({ seed: 77 }).costEstimation.estimateRegionalCosts(architecture), 100))
    expect(a).toEqual(b)
  })

  it('arquitecturas malformadas se informan como VALIDATION', async () => {
    const services = make()
    for (const bad of [null, {}, { ...architectureOf('crm'), services: 'x' }]) {
      const error = expectError(await settle(services.costEstimation.estimateRegionalCosts(bad as unknown as ArchitectureDefinition), 100))
      expect(error).toMatchObject({ code: 'VALIDATION', retryable: false })
    }
  })

  it('un RangeError del dominio no llega a la UI: se convierte en VALIDATION', async () => {
    const architecture = architectureOf('crm')
    const negative: ArchitectureDefinition = { ...architecture, usageProfile: { ...architecture.usageProfile, storageGb: -1 } }
    const fractional: ArchitectureDefinition = { ...architecture, usageProfile: { ...architecture.usageProfile, monthlyApiRequests: 1.5 } }
    const unknownService = { ...architecture, services: [{ ...architecture.services[0]!, id: 'ec2' }] } as unknown as ArchitectureDefinition
    for (const bad of [negative, fractional, unknownService]) {
      const error = expectError(await settle(make().costEstimation.estimateRegionalCosts(bad), 100))
      expect(error).toMatchObject({ code: 'VALIDATION', retryable: false })
      expect(tFor('es').error(error)).toBe(tFor('es')('errors.service.VALIDATION'))
    }
  })

  it('soporta fallo configurado (once y always) y cancelación', async () => {
    const architecture = architectureOf('crm')
    const once = make({ failures: [{ target: 'cost', mode: 'once' }] })
    expectError(await settle(once.costEstimation.estimateRegionalCosts(architecture), 100))
    expectOk(await settle(once.costEstimation.estimateRegionalCosts(architecture), 100))
    const always = make({ failures: [{ target: 'cost', mode: 'always' }] })
    expectError(await settle(always.costEstimation.estimateRegionalCosts(architecture), 100))
    expectError(await settle(always.costEstimation.estimateRegionalCosts(architecture), 100))
    const controller = new AbortController()
    const outcome = settle(make().costEstimation.estimateRegionalCosts(architecture, { signal: controller.signal }), 10)
    controller.abort()
    expect(expectError(await outcome).code).toBe('ABORTED')
    expect(vi.getTimerCount()).toBe(0)
  })
})

describe('registro y configuración (9.7)', () => {
  it('createMockServices devuelve los cuatro servicios del contrato', () => {
    const services = createMockServices()
    expect(Object.keys(services).sort()).toEqual(['applicationGeneration', 'costEstimation', 'modernization', 'report'])
    expect(typeof services.modernization.listLegacyApplications).toBe('function')
    expect(typeof services.modernization.runAssessment).toBe('function')
    expect(typeof services.applicationGeneration.listTemplates).toBe('function')
    expect(typeof services.applicationGeneration.runGeneration).toBe('function')
    expect(typeof services.applicationGeneration.generateApplication).toBe('function')
    expect(typeof services.applicationGeneration.generateArchitecture).toBe('function')
    expect(typeof services.report.getReportMetadata).toBe('function')
    expect(typeof services.costEstimation.estimateRegionalCosts).toBe('function')
  })

  it('la latencia por defecto está entre 400 y 900 ms', async () => {
    const services = createMockServices({ seed: 3 })
    let done = false
    void services.modernization.listLegacyApplications().then(() => {
      done = true
    })
    await vi.advanceTimersByTimeAsync(399)
    expect(done).toBe(false)
    await vi.advanceTimersByTimeAsync(501)
    expect(done).toBe(true)
  })

  it('dos contenedores con la misma semilla producen la misma salida', async () => {
    const run = async () => expectOk(await settle(make({ seed: 9 }).report.getReportMetadata({ assessmentId: 'a', applicationId: 'x', applicationName: 'X', status: 'completed', startedAt: '', completedAt: '', durationMs: 5 }), 100))
    expect(await run()).toEqual(await run())
  })
})
