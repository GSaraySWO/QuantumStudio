import type {
  AssessmentProgress,
  AssessmentRequest,
  AssessmentResult,
  AssessmentStatus,
  AssessmentStep,
  AssessmentStepId,
  BusinessCriticality,
  CatalogFilters,
  Complexity,
  LegacyApplication,
  LegacyTechnology,
  ReportMetadata,
  ServiceError,
  SimulationStatus,
  StepProgress,
} from '@/types'
import type { DisplayText, MessageDescriptor } from '@/types'
import type { MessageKey } from '@/i18n/keys'

describe('Tipos de modernización (design 6.2)', () => {
  it('LegacyTechnology contiene exactamente las seis pilas', () => {
    expectTypeOf<LegacyTechnology>().toEqualTypeOf<
      'cobol-zos' | 'java8-spring' | 'oracle-forms' | 'vb6-sqlserver' | 'dotnet35' | 'php5-mysql'
    >()
  })

  it('Complexity y BusinessCriticality son uniones literales exactas', () => {
    expectTypeOf<Complexity>().toEqualTypeOf<'low' | 'medium' | 'high' | 'very-high'>()
    expectTypeOf<BusinessCriticality>().toEqualTypeOf<'low' | 'medium' | 'high' | 'mission-critical'>()
    expectTypeOf<string>().not.toExtend<Complexity>()
    expectTypeOf<string>().not.toExtend<BusinessCriticality>()
  })

  it('AssessmentStepId contiene los ocho pasos en orden de diseño', () => {
    expectTypeOf<AssessmentStepId>().toEqualTypeOf<
      | 'read-source-code'
      | 'read-documentation'
      | 'understand-architecture'
      | 'evaluate-dependencies'
      | 'evaluate-rules'
      | 'identify-technical-debt'
      | 'generate-recommendations'
      | 'generate-report'
    >()
  })

  it('LegacyApplication tiene los campos de design 6.2', () => {
    expectTypeOf<LegacyApplication>().toEqualTypeOf<{
      id: string
      nameKey: MessageKey
      descriptionKey: MessageKey
      technology: LegacyTechnology
      version: string
      ageYears: number
      complexity: Complexity
      criticality: BusinessCriticality
    }>()
    // @ts-expect-error la tecnología debe ser uno de los identificadores permitidos
    const invalid: LegacyApplication['technology'] = 'cobol'
    expect(invalid).toBe('cobol')
  })

  it('CatalogFilters usa null para "sin filtro" y no admite textos libres en los filtros', () => {
    expectTypeOf<CatalogFilters>().toEqualTypeOf<{
      search: string
      technology: LegacyTechnology | null
      complexity: Complexity | null
      criticality: BusinessCriticality | null
    }>()
    // @ts-expect-error undefined no es un valor válido de filtro
    const invalid: CatalogFilters = { search: '', technology: undefined, complexity: null, criticality: null }
    expect(invalid.search).toBe('')
  })

  it('AssessmentStep es StepProgress de AssessmentStepId', () => {
    expectTypeOf<AssessmentStep>().toEqualTypeOf<StepProgress<AssessmentStepId>>()
  })

  it('AssessmentProgress expone los seis campos de progreso', () => {
    expectTypeOf<AssessmentProgress>().toEqualTypeOf<{
      status: SimulationStatus
      steps: AssessmentStep[]
      currentStepIndex: number
      percent: number
      activityMessage: MessageDescriptor | null
      error: ServiceError | null
    }>()
  })

  it('AssessmentRequest solo exige la aplicación', () => {
    expectTypeOf<AssessmentRequest>().toEqualTypeOf<{
      application: LegacyApplication
      resumeFromStepIndex?: number
    }>()
  })

  it('AssessmentResult y ReportMetadata coinciden con el diseño', () => {
    expectTypeOf<AssessmentStatus>().toEqualTypeOf<'completed'>()
    expectTypeOf<AssessmentResult>().toEqualTypeOf<{
      assessmentId: string
      applicationId: string
      applicationName: DisplayText
      status: AssessmentStatus
      startedAt: string
      completedAt: string
      durationMs: number
    }>()
    expectTypeOf<ReportMetadata>().toEqualTypeOf<{
      reportId: string
      assessmentId: string
      applicationName: DisplayText
      status: AssessmentStatus
      generatedAt: string
      durationMs: number
      engine: 'simulated'
      isSimulated: true
    }>()
    // @ts-expect-error isSimulated solo puede ser true
    const invalid: ReportMetadata['isSimulated'] = false
    expect(invalid).toBe(false)
  })
})
