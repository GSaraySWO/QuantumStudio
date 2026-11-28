import type { MessageDescriptor } from '@/types'
import type {
  ApplicationSource,
  ApplicationTemplate,
  ArchitectureDefinition,
  AssessmentRequest,
  AssessmentResult,
  AssessmentStepId,
  CostComparison,
  GeneratedApplication,
  GenerationRequest,
  GenerationResult,
  GenerationStepId,
  LegacyApplication,
  ReportMetadata,
  ServiceError,
  SimulationAction,
} from '@/types'
import type {
  ApplicationGenerationService,
  ArchitectureGenerationApi,
  AssessmentApi,
  CostEstimationService,
  FailureRule,
  GenerationJobApi,
  HtmlGenerationApi,
  JobCallbacks,
  LegacyCatalogApi,
  MockServiceConfig,
  ModernizationService,
  ReportService,
  RequestOptions,
  Services,
  StepEvent,
  TemplateCatalogApi,
} from '@/services/contracts'

type Opts = RequestOptions | undefined

describe('Contratos de servicio (design 7.2)', () => {
  it('RequestOptions admite un AbortSignal opcional (Req 15.5)', () => {
    expectTypeOf<RequestOptions>().toEqualTypeOf<{ signal?: AbortSignal }>()
    expectTypeOf<RequestOptions['signal']>().toEqualTypeOf<AbortSignal | undefined>()
    const ok: RequestOptions = { signal: new AbortController().signal }
    const empty: RequestOptions = {}
    expect([ok, empty]).toHaveLength(2)
    // @ts-expect-error signal debe ser un AbortSignal
    const bad: RequestOptions = { signal: true }
    expect(bad).toBeDefined()
  })

  it('JobCallbacks recibe StepEvent del tipo de paso indicado', () => {
    expectTypeOf<JobCallbacks<AssessmentStepId>['onEvent']>().toEqualTypeOf<
      (event: StepEvent<AssessmentStepId>) => void
    >()
    // @ts-expect-error falta onEvent
    const missing: JobCallbacks<AssessmentStepId> = {}
    expect(missing).toBeDefined()
  })

  it('StepEvent es una unión discriminada con los payloads de design 5.1', () => {
    type E = StepEvent<GenerationStepId>
    expectTypeOf<E['type']>().toEqualTypeOf<
      'step-started' | 'activity' | 'step-completed' | 'step-failed'
    >()
    expectTypeOf<Extract<E, { type: 'step-started' }>>().toEqualTypeOf<{
      type: 'step-started'
      runId: number
      stepId: GenerationStepId
      stepIndex: number
      activityMessage: MessageDescriptor
      percent: number
    }>()
    expectTypeOf<Extract<E, { type: 'activity' }>>().toEqualTypeOf<{
      type: 'activity'
      runId: number
      stepId: GenerationStepId
      activityMessage: MessageDescriptor
      percent: number
    }>()
    expectTypeOf<Extract<E, { type: 'step-completed' }>>().toEqualTypeOf<{
      type: 'step-completed'
      runId: number
      stepId: GenerationStepId
      stepIndex: number
      percent: number
    }>()
    expectTypeOf<Extract<E, { type: 'step-failed' }>['error']>().toEqualTypeOf<ServiceError>()
    // @ts-expect-error stepId debe pertenecer al tipo de paso
    const bad: StepEvent<AssessmentStepId> = { type: 'step-completed', runId: 1, stepId: 'x', stepIndex: 0, percent: 1 }
    expect(bad).toBeDefined()
    // @ts-expect-error step-failed exige error
    const noError: E = { type: 'step-failed', runId: 1, stepId: 'x' as GenerationStepId, stepIndex: 0 }
    expect(noError).toBeDefined()
  })

  it('los eventos son compatibles con los campos de SimulationAction', () => {
    type Started = Extract<StepEvent<AssessmentStepId>, { type: 'step-started' }>
    type Act = Extract<SimulationAction<AssessmentStepId, AssessmentResult>, { type: 'STEP_STARTED' }>
    expectTypeOf<Omit<Started, 'type' | 'stepIndex'>>().toEqualTypeOf<Omit<Act, 'type'>>()
  })

  it('LegacyCatalogApi, TemplateCatalogApi y ReportService devuelven Promise tipada', () => {
    expectTypeOf<LegacyCatalogApi['listLegacyApplications']>().toEqualTypeOf<
      (options?: RequestOptions) => Promise<LegacyApplication[]>
    >()
    expectTypeOf<TemplateCatalogApi['listTemplates']>().toEqualTypeOf<
      (options?: RequestOptions) => Promise<ApplicationTemplate[]>
    >()
    expectTypeOf<ReportService['getReportMetadata']>().toEqualTypeOf<
      (result: AssessmentResult, options?: RequestOptions) => Promise<ReportMetadata>
    >()
  })

  it('AssessmentApi y GenerationJobApi reciben runId, callbacks y opciones', () => {
    expectTypeOf<AssessmentApi['runAssessment']>().toEqualTypeOf<
      (
        request: AssessmentRequest & { runId: number },
        callbacks: JobCallbacks<AssessmentStepId>,
        options?: RequestOptions,
      ) => Promise<AssessmentResult>
    >()
    expectTypeOf<GenerationJobApi['runGeneration']>().toEqualTypeOf<
      (
        request: GenerationRequest & { runId: number },
        callbacks: JobCallbacks<GenerationStepId>,
        options?: RequestOptions,
      ) => Promise<GenerationResult>
    >()
  })

  it('HtmlGenerationApi, ArchitectureGenerationApi y CostEstimationService', () => {
    expectTypeOf<HtmlGenerationApi['generateApplication']>().toEqualTypeOf<
      (source: ApplicationSource, options?: RequestOptions) => Promise<GeneratedApplication>
    >()
    expectTypeOf<ArchitectureGenerationApi['generateArchitecture']>().toEqualTypeOf<
      (source: ApplicationSource, options?: RequestOptions) => Promise<ArchitectureDefinition>
    >()
    expectTypeOf<CostEstimationService['estimateRegionalCosts']>().toEqualTypeOf<
      (architecture: ArchitectureDefinition, options?: RequestOptions) => Promise<CostComparison>
    >()
  })

  it('los servicios compuestos extienden sus interfaces pequeñas', () => {
    expectTypeOf<ModernizationService>().toExtend<LegacyCatalogApi>()
    expectTypeOf<ModernizationService>().toExtend<AssessmentApi>()
    expectTypeOf<ApplicationGenerationService>().toExtend<TemplateCatalogApi>()
    expectTypeOf<ApplicationGenerationService>().toExtend<GenerationJobApi>()
    expectTypeOf<ApplicationGenerationService>().toExtend<HtmlGenerationApi>()
    expectTypeOf<ApplicationGenerationService>().toExtend<ArchitectureGenerationApi>()
    expectTypeOf<keyof ModernizationService>().toEqualTypeOf<
      'listLegacyApplications' | 'runAssessment'
    >()
    expectTypeOf<keyof ApplicationGenerationService>().toEqualTypeOf<
      'listTemplates' | 'runGeneration' | 'generateApplication' | 'generateArchitecture'
    >()
  })

  it('cada método de servicio devuelve una Promise (Req 15.2)', () => {
    type Methods =
      | ModernizationService[keyof ModernizationService]
      | ApplicationGenerationService[keyof ApplicationGenerationService]
      | ReportService[keyof ReportService]
      | CostEstimationService[keyof CostEstimationService]
    type Returns = Methods extends (...args: never[]) => infer R ? R : never
    expectTypeOf<Returns>().toExtend<Promise<unknown>>()
    // Un valor síncrono no cumple el contrato.
    // @ts-expect-error debe devolver Promise
    const sync: LegacyCatalogApi = { listLegacyApplications: () => [] as LegacyApplication[] }
    expect(sync).toBeDefined()
  })

  it('las promesas se rechazan con ServiceError tipado (Req 15.10)', () => {
    // El tipo de rechazo no se expresa en Promise; el contrato lo documenta y ServiceError lo fija.
    expectTypeOf<ServiceError['code']>().toEqualTypeOf<
      'SIMULATED_FAILURE' | 'NETWORK' | 'TIMEOUT' | 'NOT_FOUND' | 'VALIDATION' | 'ABORTED' | 'UNKNOWN'
    >()
    expectTypeOf<ServiceError['params']>().toEqualTypeOf<Readonly<Record<string, string | number>> | undefined>()
    const abort: ServiceError = { code: 'ABORTED', retryable: false }
    expect(abort.code).toBe('ABORTED')
  })

  it('Services agrega los cuatro módulos (Req 1.9)', () => {
    expectTypeOf<Services>().toEqualTypeOf<{
      modernization: ModernizationService
      applicationGeneration: ApplicationGenerationService
      report: ReportService
      costEstimation: CostEstimationService
    }>()
    // @ts-expect-error falta costEstimation
    const incomplete: Services = {
      modernization: {} as ModernizationService,
      applicationGeneration: {} as ApplicationGenerationService,
      report: {} as ReportService,
    }
    expect(incomplete).toBeDefined()
  })

  it('las siete capacidades de Req 15.1 tienen un método explícito', () => {
    expectTypeOf<Services['modernization']['listLegacyApplications']>().toBeFunction() // catálogo heredado
    expectTypeOf<Services['modernization']['runAssessment']>().toBeFunction() // evaluación
    expectTypeOf<Services['applicationGeneration']['listTemplates']>().toBeFunction() // plantillas
    expectTypeOf<Services['applicationGeneration']['runGeneration']>().toBeFunction() // generación
    expectTypeOf<Services['applicationGeneration']['generateApplication']>().toBeFunction() // HTML
    expectTypeOf<Services['applicationGeneration']['generateArchitecture']>().toBeFunction() // arquitectura
    expectTypeOf<Services['costEstimation']['estimateRegionalCosts']>().toBeFunction() // costos
    // Cada método acepta RequestOptions como último parámetro opcional.
    expectTypeOf<Parameters<Services['modernization']['listLegacyApplications']>[0]>().toEqualTypeOf<Opts>()
    expectTypeOf<Parameters<Services['costEstimation']['estimateRegionalCosts']>[1]>().toEqualTypeOf<Opts>()
  })

  it('FailureRule limita destinos, pasos y modos', () => {
    expectTypeOf<FailureRule['target']>().toEqualTypeOf<
      'catalog' | 'templates' | 'assessment' | 'generation' | 'html' | 'architecture' | 'report' | 'cost'
    >()
    expectTypeOf<FailureRule['stepId']>().toEqualTypeOf<
      AssessmentStepId | GenerationStepId | undefined
    >()
    expectTypeOf<FailureRule['mode']>().toEqualTypeOf<'once' | 'always'>()
    // @ts-expect-error destino desconocido
    const bad: FailureRule = { target: 'other', mode: 'once' }
    expect(bad).toBeDefined()
    // @ts-expect-error falta mode
    const noMode: FailureRule = { target: 'catalog' }
    expect(noMode).toBeDefined()
  })

  it('MockServiceConfig tiene la forma de design 7.2', () => {
    expectTypeOf<MockServiceConfig>().toEqualTypeOf<{
      latencyMs: number | { min: number; max: number }
      assessmentDurationMs: number
      generationDurationMs: number
      speedFactor: number
      failures: FailureRule[]
      seed: number
      now: () => Date
    }>()
    // @ts-expect-error latencyMs necesita min y max
    const bad: MockServiceConfig['latencyMs'] = { min: 1 }
    expect(bad).toBeDefined()
  })
})
