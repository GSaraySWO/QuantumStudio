import type {
  ApplicationSource,
  ApplicationTemplate,
  ArchitectureTraits,
  BusinessDomainId,
  CustomRequirements,
  CustomRequirementsDraft,
  DataModel,
  GeneratedApplication,
  GenerationProgress,
  GenerationRequest,
  GenerationResult,
  GenerationStep,
  GenerationStepId,
  ServiceError,
  SimulationStatus,
  SourceMode,
  StepProgress,
  TemplateId,
  UsageProfile,
} from '@/types'
import type { DisplayText, MessageDescriptor } from '@/types'
import type { MessageKey } from '@/i18n/keys'

describe('Tipos de nueva aplicación (design 6.4)', () => {
  it('TemplateId contiene exactamente las ocho plantillas', () => {
    expectTypeOf<TemplateId>().toEqualTypeOf<
      | 'crm'
      | 'inventory'
      | 'employees'
      | 'expenses'
      | 'sales-dashboard'
      | 'documents'
      | 'projects'
      | 'customer-service'
    >()
    expectTypeOf<string>().not.toExtend<TemplateId>()
  })

  it('BusinessDomainId incluye "other" y once dominios más', () => {
    expectTypeOf<BusinessDomainId>().toEqualTypeOf<
      | 'finance'
      | 'insurance'
      | 'health'
      | 'retail'
      | 'logistics'
      | 'manufacturing'
      | 'education'
      | 'human-resources'
      | 'professional-services'
      | 'public-sector'
      | 'telecom'
      | 'other'
    >()
    expectTypeOf<'other'>().toExtend<BusinessDomainId>()
  })

  it('SourceMode y DataModel son uniones literales', () => {
    expectTypeOf<SourceMode>().toEqualTypeOf<'template' | 'custom'>()
    expectTypeOf<DataModel>().toEqualTypeOf<'relational' | 'document'>()
  })

  it('ApplicationTemplate y ArchitectureTraits coinciden con el diseño', () => {
    expectTypeOf<ArchitectureTraits>().toEqualTypeOf<{
      dataModel: DataModel
      requiresAuth: boolean
      usesAi: boolean
    }>()
    expectTypeOf<ApplicationTemplate>().toEqualTypeOf<{
      id: TemplateId
      nameKey: MessageKey
      descriptionKey: MessageKey
      iconKey: string
      traits: ArchitectureTraits
      usageProfile: UsageProfile
    }>()
  })

  it('el borrador y los requisitos validados son tipos distintos', () => {
    expectTypeOf<CustomRequirementsDraft['domain']>().toEqualTypeOf<BusinessDomainId | ''>()
    expectTypeOf<CustomRequirements['domain']>().toEqualTypeOf<BusinessDomainId>()
    expectTypeOf<CustomRequirementsDraft['domainOther']>().toEqualTypeOf<string>()
    expectTypeOf<CustomRequirements['domainOther']>().toEqualTypeOf<string | undefined>()
    expectTypeOf<CustomRequirementsDraft>().not.toEqualTypeOf<CustomRequirements>()
    expectTypeOf<CustomRequirements>().not.toExtend<CustomRequirementsDraft>()
    // @ts-expect-error un requisito validado no admite el dominio vacío del borrador
    const invalid: CustomRequirements['domain'] = ''
    expect(invalid).toBe('')
  })

  it('ApplicationSource es una unión discriminada por kind', () => {
    expectTypeOf<ApplicationSource>().toEqualTypeOf<
      { kind: 'template'; templateId: TemplateId } | { kind: 'custom'; requirements: CustomRequirements }
    >()
    const describeSource = (source: ApplicationSource): string =>
      source.kind === 'template' ? source.templateId : source.requirements.name
    expect(describeSource({ kind: 'template', templateId: 'crm' })).toBe('crm')
    // @ts-expect-error una fuente de plantilla no puede llevar requisitos personalizados
    const invalid: ApplicationSource = { kind: 'template', requirements: {} }
    expect(invalid.kind).toBe('template')
  })

  it('GenerationStepId contiene los diez pasos en orden de diseño', () => {
    expectTypeOf<GenerationStepId>().toEqualTypeOf<
      | 'analyze-requirements'
      | 'define-architecture'
      | 'design-data'
      | 'generate-synthetic-data'
      | 'create-screens'
      | 'implement-logic'
      | 'refine-ux'
      | 'validate-functionality'
      | 'generate-application'
      | 'prepare-cloud-architecture'
    >()
    expectTypeOf<GenerationStep>().toEqualTypeOf<StepProgress<GenerationStepId>>()
  })

  it('GenerationProgress expone los seis campos de progreso', () => {
    expectTypeOf<GenerationProgress>().toEqualTypeOf<{
      status: SimulationStatus
      steps: GenerationStep[]
      currentStepIndex: number
      percent: number
      activityMessage: MessageDescriptor | null
      error: ServiceError | null
    }>()
  })

  it('GenerationRequest, GenerationResult y GeneratedApplication coinciden con el diseño', () => {
    expectTypeOf<GenerationRequest>().toEqualTypeOf<{
      source: ApplicationSource
      resumeFromStepIndex?: number
    }>()
    expectTypeOf<GenerationResult>().toEqualTypeOf<{
      generationId: string
      sourceKey: string
      applicationName: DisplayText
      completedAt: string
      durationMs: number
    }>()
    expectTypeOf<GeneratedApplication>().toEqualTypeOf<{
      id: string
      sourceKey: string
      sourceKind: SourceMode
      name: string
      description: string
      viewNames: string[]
      html: string
      demoUrl?: string
      filename: string
      sizeBytes: number
      generatorVersion: string
    }>()
  })
})
