/**
 * Referencias estáticas (tareas 22.1 a 22.7 y 25.5, design 14.8): cada clave que los módulos de datos y dominio
 * referencian existe con texto no vacío en los tres idiomas.
 */
import { generateArchitecture } from '@/domain/architecture'
import { calculateCostComparison } from '@/domain/cost'
import { assessmentSteps, generationSteps, stepNameKey } from '@/domain/steps'
import { validateCustomRequirements } from '@/domain/validation'
import { activityKeysFor } from '@/test/activityKeys'
import { awsServiceCatalog } from '@/mocks/data/awsServiceCatalog'
import { legacyApplications } from '@/mocks/data/legacyApplications'
import { applicationTemplates } from '@/mocks/data/templates'
import { expectKeysResolveInAllLocales } from '@/test/localeFixtures'
import type { ApplicationSource, BusinessCriticality, BusinessDomainId, Complexity, ServiceErrorCode, StepStatus, SimulationStatus } from '@/types'

const SERVICE_ERROR_CODES: readonly ServiceErrorCode[] = ['SIMULATED_FAILURE', 'NETWORK', 'TIMEOUT', 'NOT_FOUND', 'VALIDATION', 'ABORTED', 'UNKNOWN']
const VALIDATION_CODES = ['required', 'tooShort', 'tooLong', 'duplicate', 'tooFewItems', 'tooManyItems'] as const
const STEP_STATUSES: readonly StepStatus[] = ['pending', 'in-progress', 'completed', 'failed']
const SIMULATION_STATUSES: readonly SimulationStatus[] = ['idle', 'running', 'completed', 'failed']
const COMPLEXITIES: readonly Complexity[] = ['low', 'medium', 'high', 'very-high']
const CRITICALITIES: readonly BusinessCriticality[] = ['low', 'medium', 'high', 'mission-critical']
const DOMAINS: readonly BusinessDomainId[] = [
  'finance',
  'insurance',
  'health',
  'retail',
  'logistics',
  'manufacturing',
  'education',
  'human-resources',
  'professional-services',
  'public-sector',
  'telecom',
  'other',
]

describe('referencias estáticas en los tres idiomas', () => {
  it('cada ServiceErrorCode tiene errors.service.<code> y existe errors.generic (Req 25.5)', () => {
    expectKeysResolveInAllLocales([...SERVICE_ERROR_CODES.map((code) => `errors.service.${code}`), 'errors.generic'], 'errores de servicio')
  })

  it('cada código de validación tiene errors.validation.<code> (Req 25.10)', () => {
    expectKeysResolveInAllLocales(VALIDATION_CODES.map((code) => `errors.validation.${code}`), 'validación')
    const { errors } = validateCustomRequirements({ name: '', description: 'x', domain: '', domainOther: '', objectives: [], features: ['ab'], userTypes: ['a', 'a'] })
    const issues = [errors.name, errors.description, errors.domain, errors.objectives?.list, errors.features?.items[0], errors.userTypes?.items[0]]
    for (const issue of issues) expect(issue).toBeDefined()
    expectKeysResolveInAllLocales(
      issues.map((issue) => `errors.validation.${issue!.code}`),
      'problemas de validación',
    )
  })

  it('cada paso tiene nombre y cada estado tiene texto (Req 5.2, 9.2, 22.3)', () => {
    expectKeysResolveInAllLocales(assessmentSteps.map((step) => stepNameKey('assessment', step.id)), 'pasos de evaluación')
    expectKeysResolveInAllLocales(generationSteps.map((step) => stepNameKey('generation', step.id)), 'pasos de generación')
    expectKeysResolveInAllLocales(STEP_STATUSES.map((status) => `workflow.status.${status}`), 'estados de paso')
    expectKeysResolveInAllLocales(SIMULATION_STATUSES.map((status) => `workflow.simulationStatus.${status}`), 'estados de simulación')
  })

  it('cada paso tiene al menos dos mensajes de actividad (Req 5.5, 9.5)', () => {
    for (const step of assessmentSteps) expectKeysResolveInAllLocales(activityKeysFor('assessment', step.id), `actividad ${step.id}`)
    for (const step of generationSteps) expectKeysResolveInAllLocales(activityKeysFor('generation', step.id), `actividad ${step.id}`)
  })

  it('aplicaciones heredadas, plantillas, complejidad, criticidad y dominios (Req 4.2, 7.2, 8.5)', () => {
    expectKeysResolveInAllLocales(legacyApplications.flatMap((app) => [app.nameKey, app.descriptionKey]), 'catálogo heredado')
    expectKeysResolveInAllLocales(applicationTemplates.flatMap((template) => [template.nameKey, template.descriptionKey]), 'plantillas')
    expectKeysResolveInAllLocales(COMPLEXITIES.map((value) => `modernization.complexity.${value}`), 'complejidad')
    expectKeysResolveInAllLocales(CRITICALITIES.map((value) => `modernization.criticality.${value}`), 'criticidad')
    expectKeysResolveInAllLocales(DOMAINS.map((value) => `newapp.businessDomain.${value}`), 'dominios')
    expectKeysResolveInAllLocales(['modernization.report.engine.simulated', 'modernization.report.statusValue.completed'], 'informe')
  })

  it('catálogo AWS, capas, conexiones, leyenda, justificaciones y costos (Req 11, 12)', () => {
    expectKeysResolveInAllLocales(
      Object.values(awsServiceCatalog).flatMap((entry) => [entry.categoryKey, entry.descriptionKey, entry.responsibilityKey]),
      'catálogo AWS',
    )
    const sources: ApplicationSource[] = applicationTemplates.map((template) => ({ kind: 'template', templateId: template.id }))
    for (const source of sources) {
      const architecture = generateArchitecture(source)
      const cost = calculateCostComparison(architecture)
      expectKeysResolveInAllLocales(
        [
          ...architecture.layers.map((layer) => layer.titleKey),
          ...architecture.connections.map((connection) => connection.labelKey),
          ...architecture.connections.map((connection) => `architecture.connectionKinds.${connection.kind}.name`),
          ...architecture.connections.map((connection) => `architecture.connectionKinds.${connection.kind}.style`),
          ...architecture.rationale.map((line) => line.key),
          ...cost.rows.map((row) => row.basis.key),
          ...cost.metadata.assumptions.map((line) => line.key),
          ...cost.regions.flatMap((region) => (region.region.suffixKey ? [region.region.suffixKey] : [])),
          `cost.tiers.${cost.usageProfile.tier}`,
        ],
        `arquitectura y costos de ${source.kind === 'template' ? source.templateId : 'custom'}`,
      )
    }
    expectKeysResolveInAllLocales(['cost.notice.noChileRegion', 'cost.notice.illustrative', 'cost.regionalAlternative'], 'avisos de costos (A17)')
  })
})
