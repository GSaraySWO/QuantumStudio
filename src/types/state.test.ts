import type { MessageDescriptor } from '@/types'
import type {
  ApplicationSource,
  ArchitectureDefinition,
  ArtifactAction,
  AssessmentAction,
  AssessmentProgress,
  AssessmentResult,
  AssessmentStepId,
  AsyncResource,
  AsyncStatus,
  CatalogFilters,
  CostComparison,
  CustomRequirementsDraft,
  GeneratedApplication,
  GenerationAction,
  GenerationProgress,
  GenerationResult,
  GenerationStepId,
  LegacyApplication,
  ModernizationAction,
  ModernizationState,
  NewAppAction,
  NewAppState,
  ReportMetadata,
  ServiceError,
  SimulationAction,
  SimulationState,
  SimulationStatus,
  SourceMode,
  StepProgress,
  TemplateId,
  WorkflowState,
} from '@/types'

function assertNever(value: never): never {
  throw new Error(`Valor inesperado: ${JSON.stringify(value)}`)
}

describe('Tipos de estado (design 4.2 y 6.7)', () => {
  it('AsyncStatus y AsyncResource tienen la forma especificada', () => {
    expectTypeOf<AsyncStatus>().toEqualTypeOf<'idle' | 'loading' | 'success' | 'error'>()
    expectTypeOf<AsyncResource<number>>().toEqualTypeOf<{
      status: AsyncStatus
      data: number | null
      error: ServiceError | null
    }>()
  })

  it('SimulationState reutiliza SimulationStatus y StepProgress', () => {
    type S = SimulationState<'a' | 'b', string>
    expectTypeOf<S>().toEqualTypeOf<{
      runId: number
      status: SimulationStatus
      steps: StepProgress<'a' | 'b'>[]
      currentStepIndex: number
      percent: number
      activityMessage: MessageDescriptor | null
      error: ServiceError | null
      result: string | null
    }>()
  })

  it('ModernizationState tiene la forma especificada', () => {
    expectTypeOf<ModernizationState>().toEqualTypeOf<{
      filters: CatalogFilters
      selectedApplication: LegacyApplication | null
      assessment: SimulationState<AssessmentStepId, AssessmentResult>
      report: AsyncResource<ReportMetadata>
    }>()
  })

  it('NewAppState tiene la forma especificada', () => {
    expectTypeOf<NewAppState>().toEqualTypeOf<{
      mode: SourceMode
      selectedTemplateId: TemplateId | null
      customDraft: CustomRequirementsDraft
      source: ApplicationSource | null
      generation: SimulationState<GenerationStepId, GenerationResult>
      artifacts: {
        application: AsyncResource<GeneratedApplication>
        architecture: AsyncResource<ArchitectureDefinition>
        costComparison: AsyncResource<CostComparison>
      }
    }>()
  })

  it('WorkflowState agrupa ambos flujos', () => {
    expectTypeOf<WorkflowState>().toEqualTypeOf<{
      modernization: ModernizationState
      newApp: NewAppState
    }>()
  })
})

describe('Equivalencia de los progresos con SimulationState (design 6.2 y 6.4)', () => {
  type Keys = 'status' | 'steps' | 'currentStepIndex' | 'percent' | 'activityMessage' | 'error'

  it('AssessmentProgress equivale al Pick especificado', () => {
    expectTypeOf<AssessmentProgress>().toEqualTypeOf<
      Pick<SimulationState<AssessmentStepId, AssessmentResult>, Keys>
    >()
  })

  it('GenerationProgress equivale al Pick especificado', () => {
    expectTypeOf<GenerationProgress>().toEqualTypeOf<
      Pick<SimulationState<GenerationStepId, GenerationResult>, Keys>
    >()
  })
})

describe('Acciones de simulación (design 4.3)', () => {
  type A = SimulationAction<'s1' | 's2', { ok: true }>

  it('los tipos de acción son exactamente los nueve especificados', () => {
    expectTypeOf<A['type']>().toEqualTypeOf<
      | 'START'
      | 'STEP_STARTED'
      | 'ACTIVITY'
      | 'STEP_COMPLETED'
      | 'STEP_FAILED'
      | 'COMPLETE'
      | 'RETRY'
      | 'CANCEL'
      | 'RESET'
    >()
  })

  it('se discriminan por type con la carga especificada', () => {
    expectTypeOf<Extract<A, { type: 'START' }>>().toEqualTypeOf<{
      type: 'START'
      runId: number
      stepIds: ('s1' | 's2')[]
    }>()
    expectTypeOf<Extract<A, { type: 'STEP_FAILED' }>['error']>().toEqualTypeOf<ServiceError>()
    expectTypeOf<Extract<A, { type: 'COMPLETE' }>['result']>().toEqualTypeOf<{ ok: true }>()
    expectTypeOf<Extract<A, { type: 'STEP_COMPLETED' }>>().not.toHaveProperty('activityMessage')
    expectTypeOf<Extract<A, { type: 'CANCEL' }>>().toEqualTypeOf<{ type: 'CANCEL' }>()
    expectTypeOf<Extract<A, { type: 'RESET' }>>().not.toHaveProperty('runId')
  })

  it('acepta cargas válidas y rechaza inválidas', () => {
    const valid: A = { type: 'STEP_STARTED', runId: 1, stepId: 's1', activityMessage: { key: 'common.loading' }, percent: 5 }
    // @ts-expect-error el mensaje de actividad es un descriptor, nunca texto resuelto (Req 25.6)
    const textMessage: A = { type: 'ACTIVITY', runId: 1, stepId: 's1', activityMessage: 'x', percent: 1 }
    void textMessage
    void valid
    // @ts-expect-error el stepId no pertenece a la unión
    const badStep: A = { type: 'ACTIVITY', runId: 1, stepId: 'zzz', activityMessage: { key: 'common.loading' }, percent: 1 }
    // @ts-expect-error falta runId
    const missingRun: A = { type: 'RETRY' }
    // @ts-expect-error tipo de acción desconocido
    const unknown: A = { type: 'PAUSE' }
    void [badStep, missingRun, unknown]
  })

  it('permite un manejo exhaustivo con assertNever', () => {
    function handle(action: A): string {
      switch (action.type) {
        case 'START':
        case 'STEP_STARTED':
        case 'ACTIVITY':
        case 'STEP_COMPLETED':
        case 'STEP_FAILED':
        case 'COMPLETE':
        case 'RETRY':
        case 'CANCEL':
        case 'RESET':
          return action.type
        default:
          return assertNever(action)
      }
    }
    expect(handle({ type: 'CANCEL' })).toBe('CANCEL')

    function incomplete(action: A): string {
      switch (action.type) {
        case 'START':
          return 'start'
        default:
          // @ts-expect-error quedan acciones sin manejar
          return assertNever(action)
      }
    }
    expect(incomplete({ type: 'START', runId: 1, stepIds: [] })).toBe('start')
  })
})

describe('Acciones por flujo (design 4.3)', () => {
  it('ASSESSMENT_* y GENERATION_* son las acciones de simulación con prefijo', () => {
    expectTypeOf<AssessmentAction['type']>().toEqualTypeOf<
      | 'ASSESSMENT_START'
      | 'ASSESSMENT_STEP_STARTED'
      | 'ASSESSMENT_ACTIVITY'
      | 'ASSESSMENT_STEP_COMPLETED'
      | 'ASSESSMENT_STEP_FAILED'
      | 'ASSESSMENT_COMPLETE'
      | 'ASSESSMENT_RETRY'
      | 'ASSESSMENT_CANCEL'
      | 'ASSESSMENT_RESET'
    >()
    expectTypeOf<Extract<AssessmentAction, { type: 'ASSESSMENT_START' }>['stepIds']>().toEqualTypeOf<
      AssessmentStepId[]
    >()
    expectTypeOf<Extract<AssessmentAction, { type: 'ASSESSMENT_COMPLETE' }>['result']>().toEqualTypeOf<AssessmentResult>()
    expectTypeOf<Extract<GenerationAction, { type: 'GENERATION_COMPLETE' }>['result']>().toEqualTypeOf<GenerationResult>()
    expectTypeOf<Extract<GenerationAction, { type: 'GENERATION_START' }>['stepIds']>().toEqualTypeOf<
      GenerationStepId[]
    >()
  })

  it('ModernizationAction incluye las acciones propias, REPORT_* y ASSESSMENT_*', () => {
    expectTypeOf<ModernizationAction['type']>().toEqualTypeOf<
      | 'RESET'
      | 'SET_FILTERS'
      | 'CLEAR_FILTERS'
      | 'SELECT_APPLICATION'
      | 'REPORT_STARTED'
      | 'REPORT_SUCCEEDED'
      | 'REPORT_FAILED'
      | 'REPORT_RESET'
      | AssessmentAction['type']
    >()
    expectTypeOf<Extract<ModernizationAction, { type: 'REPORT_SUCCEEDED' }>['data']>().toEqualTypeOf<ReportMetadata>()
    expectTypeOf<Extract<ModernizationAction, { type: 'SELECT_APPLICATION' }>['application']>().toEqualTypeOf<LegacyApplication>()
    // @ts-expect-error el id de tecnología no es válido
    const bad: ModernizationAction = { type: 'SET_FILTERS', filters: { technology: 'cobol' } }
    // @ts-expect-error SELECT_APPLICATION exige la aplicación
    const missing: ModernizationAction = { type: 'SELECT_APPLICATION' }
    void [bad, missing]
  })

  it('NewAppAction incluye las acciones propias, ARTIFACT_* y GENERATION_*', () => {
    expectTypeOf<NewAppAction['type']>().toEqualTypeOf<
      | 'RESET'
      | 'SET_MODE'
      | 'SELECT_TEMPLATE'
      | 'UPDATE_DRAFT'
      | 'CONFIRM_SOURCE'
      | 'ARTIFACT_STARTED'
      | 'ARTIFACT_SUCCEEDED'
      | 'ARTIFACT_FAILED'
      | 'ARTIFACT_RESET'
      | GenerationAction['type']
    >()
    expectTypeOf<Extract<NewAppAction, { type: 'SET_MODE' }>['mode']>().toEqualTypeOf<SourceMode>()
    expectTypeOf<Extract<NewAppAction, { type: 'CONFIRM_SOURCE' }>['source']>().toEqualTypeOf<ApplicationSource>()
    // @ts-expect-error la plantilla no existe
    const bad: NewAppAction = { type: 'SELECT_TEMPLATE', templateId: 'unknown' }
    // @ts-expect-error modo inválido
    const badMode: NewAppAction = { type: 'SET_MODE', mode: 'hybrid' }
    void [bad, badMode]
  })

  it('ARTIFACT_SUCCEEDED enlaza cada artefacto con su dato', () => {
    const ok: ArtifactAction = {
      type: 'ARTIFACT_SUCCEEDED',
      artifact: 'costComparison',
      data: {} as CostComparison,
    }
    void ok
    // @ts-expect-error el dato no corresponde al artefacto
    const mismatch: ArtifactAction = { type: 'ARTIFACT_SUCCEEDED', artifact: 'application', data: {} as CostComparison }
    // @ts-expect-error artefacto desconocido
    const unknown: ArtifactAction = { type: 'ARTIFACT_STARTED', artifact: 'report' }
    void [mismatch, unknown]
  })

  it('las acciones de ModernizationAction se manejan de forma exhaustiva', () => {
    function handle(action: ModernizationAction): string {
      switch (action.type) {
        case 'RESET':
        case 'SET_FILTERS':
        case 'CLEAR_FILTERS':
        case 'SELECT_APPLICATION':
        case 'REPORT_STARTED':
        case 'REPORT_SUCCEEDED':
        case 'REPORT_FAILED':
        case 'REPORT_RESET':
        case 'ASSESSMENT_START':
        case 'ASSESSMENT_STEP_STARTED':
        case 'ASSESSMENT_ACTIVITY':
        case 'ASSESSMENT_STEP_COMPLETED':
        case 'ASSESSMENT_STEP_FAILED':
        case 'ASSESSMENT_COMPLETE':
        case 'ASSESSMENT_RETRY':
        case 'ASSESSMENT_CANCEL':
        case 'ASSESSMENT_RESET':
          return action.type
        default:
          return assertNever(action)
      }
    }
    expect(handle({ type: 'CLEAR_FILTERS' })).toBe('CLEAR_FILTERS')
  })
})


