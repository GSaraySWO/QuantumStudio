/**
 * Ejecuta la suite de contrato reutilizable contra cada capacidad de los servicios mock (tarea 9.8,
 * Req 1.11, 15.1 a 15.6, 20.1) y comprueba que el mismo consumidor funciona con las implementaciones reales de los mocks.
 */
import { screen } from '@/test/render'
import { beforeAll, describe, expect, it } from 'vitest'
import { generateArchitecture } from '@/domain/architecture'
import { legacyApplications } from '@/mocks/data/legacyApplications'
import type { FailureRule, MockServiceConfig, Services } from '@/services/contracts'
import { createMockServices } from '@/services/registry'
import { defineOperationContract, describeServiceContract, type ContractScenario } from '@/test/contracts/serviceContract.contract'
import { renderWithProviders } from '@/test/renderWithProviders'
import { ServicesConsumer } from '@/test/ServicesConsumer'
import { tFor } from '@/test/localeFixtures'
import type { ApplicationSource, AssessmentResult, ReportMetadata } from '@/types'

const TEMPLATE: ApplicationSource = { kind: 'template', templateId: 'crm' }
const FIXED_NOW = new Date('2026-01-15T12:00:00.000Z')

function services(scenario: ContractScenario, target: FailureRule['target'], options: { job?: boolean } = {}): Services {
  const failures: FailureRule[] = scenario.failure === 'none' ? [] : [{ target, mode: scenario.failure === 'once' ? 'once' : 'always' }]
  const config: Partial<MockServiceConfig> = {
    // Los trabajos largos traducen la latencia a su duración total (ver `ContractScenario`).
    latencyMs: options.job ? 0 : scenario.latencyMs,
    assessmentDurationMs: scenario.latencyMs,
    generationDurationMs: scenario.latencyMs,
    failures,
    now: () => FIXED_NOW,
  }
  return createMockServices(config)
}

const isArray = (value: unknown): value is unknown[] => Array.isArray(value)

const assessmentResult: AssessmentResult = {
  assessmentId: 'assessment:legacy-01:1',
  applicationId: 'legacy-01',
  applicationName: { key: 'modernization.catalog.apps.legacy-01.name' },
  status: 'completed',
  startedAt: FIXED_NOW.toISOString(),
  completedAt: FIXED_NOW.toISOString(),
  durationMs: 10,
}

beforeAll(async () => {
  await import('@/domain/html/generateApplicationHtml')
})

describeServiceContract('modernization (catálogo heredado y evaluación)', [
  defineOperationContract({
    name: 'listLegacyApplications',
    setup: (scenario) => {
      const { modernization } = services(scenario, 'catalog')
      return { invoke: (options) => modernization.listLegacyApplications(options) }
    },
    assertResult: (value) => {
      expect(isArray(value) && value.length === legacyApplications.length).toBe(true)
      expect(value[0]).toMatchObject({ id: expect.any(String), nameKey: expect.any(String), descriptionKey: expect.any(String), technology: expect.any(String) })
    },
  }),
  defineOperationContract({
    name: 'runAssessment',
    latencyMs: 800,
    setup: (scenario) => {
      const { modernization } = services(scenario, 'assessment', { job: true })
      const application = legacyApplications[0]!
      return { invoke: (options) => modernization.runAssessment({ application, runId: 1 }, { onEvent: () => {} }, options) }
    },
    assertResult: (value) => expect(value).toMatchObject({ status: 'completed', assessmentId: expect.any(String), applicationName: { key: expect.any(String) }, durationMs: 800 }),
  }),
])

describeServiceContract('applicationGeneration (plantillas, generación, HTML y arquitectura)', [
  defineOperationContract({
    name: 'listTemplates',
    setup: (scenario) => {
      const { applicationGeneration } = services(scenario, 'templates')
      return { invoke: (options) => applicationGeneration.listTemplates(options) }
    },
    assertResult: (value) => {
      expect(isArray(value) && value.length === 8).toBe(true)
      expect(value[0]).toMatchObject({ id: 'crm', nameKey: 'newapp.templates.crm.name', iconKey: expect.any(String), usageProfile: expect.any(Object) })
    },
  }),
  defineOperationContract({
    name: 'runGeneration',
    latencyMs: 1000,
    setup: (scenario) => {
      const { applicationGeneration } = services(scenario, 'generation', { job: true })
      return { invoke: (options) => applicationGeneration.runGeneration({ source: TEMPLATE, runId: 1 }, { onEvent: () => {} }, options) }
    },
    assertResult: (value) => expect(value).toMatchObject({ sourceKey: 'template:crm', applicationName: { key: 'newapp.templates.crm.name' }, durationMs: 1000 }),
  }),
  defineOperationContract({
    name: 'generateApplication',
    setup: (scenario) => {
      const { applicationGeneration } = services(scenario, 'html')
      return { invoke: (options) => applicationGeneration.generateApplication(TEMPLATE, options) }
    },
    assertResult: (value) => expect(value).toMatchObject({ sourceKind: 'template', html: expect.stringContaining('<!doctype html>'), filename: expect.stringMatching(/\.html$/), sizeBytes: expect.any(Number) }),
  }),
  defineOperationContract({
    name: 'generateArchitecture',
    setup: (scenario) => {
      const { applicationGeneration } = services(scenario, 'architecture')
      return { invoke: (options) => applicationGeneration.generateArchitecture(TEMPLATE, options) }
    },
    assertResult: (value) => expect(value).toMatchObject({ isSimulatedProposal: true, services: expect.any(Array), connections: expect.any(Array) }),
  }),
])

describeServiceContract('report', [
  defineOperationContract<ReportMetadata>({
    name: 'getReportMetadata',
    setup: (scenario) => {
      const { report } = services(scenario, 'report')
      return { invoke: (options) => report.getReportMetadata(assessmentResult, options) }
    },
    assertResult: (value) => expect(value).toMatchObject({ isSimulated: true, engine: 'simulated', reportId: expect.any(String) }),
  }),
])

describeServiceContract('costEstimation', [
  defineOperationContract({
    name: 'estimateRegionalCosts',
    setup: (scenario) => {
      const { costEstimation } = services(scenario, 'cost')
      const architecture = generateArchitecture(TEMPLATE)
      return { invoke: (options) => costEstimation.estimateRegionalCosts(architecture, options) }
    },
    assertResult: (value) => expect(value).toMatchObject({ currency: 'USD', cheaperRegion: expect.anything(), regions: expect.any(Array), rows: expect.any(Array) }),
  }),
])

describe('el consumidor genérico con los servicios mock (9.8)', () => {
  it('funciona igual con la implementación mock del registro', async () => {
    renderWithProviders(<ServicesConsumer />, { services: createMockServices({ latencyMs: 0 }) })
    expect(await screen.findByText(tFor('es')(legacyApplications[0]!.nameKey))).toBeInTheDocument()
    expect(screen.getByTestId('template-count')).toHaveTextContent('8')
  })
})
