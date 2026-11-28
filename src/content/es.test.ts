import { describe, expect, it } from 'vitest'
import { es } from './es'
import type {
  AssessmentStepId,
  AwsRegionId,
  BusinessDomainId,
  GenerationStepId,
  ScenarioId,
  ServiceErrorCode,
} from '@/types'

const assessmentSteps: AssessmentStepId[] = [
  'read-source-code',
  'read-documentation',
  'understand-architecture',
  'evaluate-dependencies',
  'evaluate-rules',
  'identify-technical-debt',
  'generate-recommendations',
  'generate-report',
]
const generationSteps: GenerationStepId[] = [
  'analyze-requirements',
  'define-architecture',
  'design-data',
  'generate-synthetic-data',
  'create-screens',
  'implement-logic',
  'refine-ux',
  'validate-functionality',
  'generate-application',
  'prepare-cloud-architecture',
]

const nonEmpty = (record: Record<string, string>) =>
  Object.values(record).every((v) => v.trim().length > 0)

describe('content/es', () => {
  it('etiqueta los 8 pasos de evaluación y los 10 de generación', () => {
    expect(Object.keys(es.assessmentSteps)).toEqual(assessmentSteps)
    expect(Object.keys(es.generationSteps)).toEqual(generationSteps)
    expect(nonEmpty(es.assessmentSteps)).toBe(true)
    expect(nonEmpty(es.generationSteps)).toBe(true)
  })

  it('cubre los valores finitos de dominio con etiquetas', () => {
    expect(Object.keys(es.stepStatus)).toHaveLength(4)
    expect(Object.keys(es.simulationStatus)).toHaveLength(4)
    expect(es.assessmentStatus.completed).toBe('Completado')
    expect(es.complexity['very-high']).toBe('Muy alta')
    expect(es.criticality['mission-critical']).toBe('Misión crítica')
    expect(Object.keys(es.technology)).toHaveLength(6)
    expect(es.technology['cobol-zos']).toBe('COBOL / IBM z/OS')
    const domains: BusinessDomainId[] = ['finance', 'other', 'telecom']
    domains.forEach((d) => expect(es.businessDomain[d]).toBeTruthy())
    expect(Object.keys(es.businessDomain)).toHaveLength(12)
    for (const group of [es.stepStatus, es.simulationStatus, es.complexity, es.criticality, es.technology, es.businessDomain, es.errors]) {
      expect(nonEmpty(group)).toBe(true)
    }
  })

  it('tiene un mensaje por cada código de error', () => {
    const codes: ServiceErrorCode[] = ['SIMULATED_FAILURE', 'NETWORK', 'TIMEOUT', 'NOT_FOUND', 'VALIDATION', 'ABORTED', 'UNKNOWN']
    expect(Object.keys(es.errors).sort()).toEqual([...codes].sort())
  })

  it('define título y descripción de ambos escenarios', () => {
    const ids: ScenarioId[] = ['modernization', 'new-app']
    ids.forEach((id) => {
      expect(es.scenarios[id].title).toBeTruthy()
      expect(es.scenarios[id].description).toBeTruthy()
    })
    expect(es.scenarios.modernization.title).toBe('Quantum App Modernization')
    expect(es.scenarios['new-app'].title).toBe('Quantum Solution Development')
  })

  it('define etiquetas exactas de ambas regiones (design 12.3)', () => {
    const ids: AwsRegionId[] = ['sa-east-1', 'us-east-1']
    expect(Object.keys(es.regions).sort()).toEqual([...ids].sort())
    expect(es.region.saoPaulo).toBe('São Paulo (sa-east-1) — alternativa regional para Chile')
    expect(es.region.virginia).toBe('US East N. Virginia (us-east-1)')
    expect(es.regions['sa-east-1']).toBe(es.region.saoPaulo)
  })

  it('usa los avisos obligatorios con el texto exacto (design 12.3)', () => {
    expect(es.notice.noChileRegion).toBe(
      'AWS no tiene una región en Chile. São Paulo (sa-east-1) se muestra como alternativa regional para Chile.',
    )
    expect(es.notice.illustrative).toBe(
      'Todos los precios son estimaciones simuladas e ilustrativas en USD y no corresponden a precios oficiales de AWS.',
    )
  })

  it('ninguna etiqueta describe sa-east-1 como una región de Chile', () => {
    const forbidden = /regi[oó]n (de|en) Chile|Chile \(sa-east-1\)|sa-east-1[^.]*regi[oó]n (de|en) Chile/i
    expect(es.region.saoPaulo).not.toMatch(forbidden)
    expect(es.region.saoPaulo).toMatch(/alternativa regional para Chile/)
    // El único texto que menciona "región en Chile" es la negación obligatoria.
    expect(es.notice.noChileRegion.startsWith('AWS no tiene una región en Chile.')).toBe(true)
    expect(es.regions['us-east-1']).not.toMatch(/Chile/)
  })

  it('expone títulos de ruta y etiquetas de accesibilidad', () => {
    expect(nonEmpty(es.routeTitles)).toBe(true)
    expect(es.a11y.searchApplications).toBe('Buscar aplicaciones')
    expect(es.a11y.openMenu).toBe(es.nav.openMenu)
  })
})
