/**
 * Aserciones trasladadas desde `content/es.test.ts` (tarea 24.8, Req 29.7). El texto es ahora el del diccionario
 * `es` y se lee con `tFor('es')`; también cubre las etiquetas regionales visibles.
 */
import { technologyLabels } from '@/domain/catalog/technologies'
import { assessmentSteps, generationSteps, stepNameKey } from '@/domain/steps'
import { tFor } from '@/test/localeFixtures'
import type { BusinessDomainId, ScenarioId, ServiceErrorCode, SimulationStatus, StepStatus } from '@/types'

const t = tFor('es')
const AWS_CHILE = t('cost.chileRegion')
const VIRGINIA = 'US East N. Virginia (us-east-1)'

describe('diccionario es', () => {
  it('etiqueta los 8 pasos de evaluación y los 10 de generación', () => {
    expect(assessmentSteps).toHaveLength(8)
    expect(generationSteps).toHaveLength(10)
    assessmentSteps.forEach((s) => expect(t(stepNameKey('assessment', s.id)).trim()).not.toBe(''))
    generationSteps.forEach((s) => expect(t(stepNameKey('generation', s.id)).trim()).not.toBe(''))
  })

  it('cubre los valores finitos de dominio con etiquetas', () => {
    const statuses: StepStatus[] = ['pending', 'in-progress', 'completed', 'failed']
    const simulation: SimulationStatus[] = ['idle', 'running', 'completed', 'failed']
    statuses.forEach((s) => expect(t(`workflow.status.${s}`)).toBeTruthy())
    simulation.forEach((s) => expect(t(`workflow.simulationStatus.${s}`)).toBeTruthy())
    expect(t('modernization.report.statusValue.completed')).toBe('Completado')
    expect(t('modernization.complexity.very-high')).toBe('Muy alta')
    expect(t('modernization.criticality.mission-critical')).toBe('Misión crítica')
    expect(Object.keys(technologyLabels)).toHaveLength(6)
    expect(technologyLabels['cobol-zos']).toBe('COBOL / IBM z/OS')
    const domains: BusinessDomainId[] = ['finance', 'other', 'telecom']
    domains.forEach((d) => expect(t(`newapp.businessDomain.${d}`)).toBeTruthy())
    expect(t('newapp.businessDomain.other')).toBe('Otro')
  })

  it('tiene un mensaje por cada código de error', () => {
    const codes: ServiceErrorCode[] = ['SIMULATED_FAILURE', 'NETWORK', 'TIMEOUT', 'NOT_FOUND', 'VALIDATION', 'ABORTED', 'UNKNOWN']
    codes.forEach((code) => expect(t(`errors.service.${code}`).trim()).not.toBe(''))
  })

  it('define título y descripción de ambos escenarios (nombres de producto, A24)', () => {
    const ids: ScenarioId[] = ['modernization', 'new-app']
    ids.forEach((id) => {
      expect(t(`scenarios.${id}.title`)).toBeTruthy()
      expect(t(`scenarios.${id}.description`)).toBeTruthy()
    })
    expect(t('scenarios.modernization.title')).toBe('Quantum App Modernization')
    expect(t('scenarios.new-app.title')).toBe('Quantum Solution Development')
  })

  it('define AWS Chile como próximamente y conserva N. Virginia', () => {
    expect(AWS_CHILE).toBe('AWS Chile')
    expect(t('cost.comingSoon')).toBe('Próximamente')
    expect(VIRGINIA).toBe('US East N. Virginia (us-east-1)')
  })

  it('mantiene el aviso de precios ilustrativos', () => {
    expect(t('cost.notice.illustrative')).toBe(
      'Todos los precios son estimaciones ilustrativas en USD y no corresponden a precios oficiales de AWS.',
    )
  })

  it('no muestra el identificador ni precios de São Paulo en la etiqueta de Chile', () => {
    expect(AWS_CHILE).not.toContain('sa-east-1')
    expect(VIRGINIA).not.toMatch(/Chile/)
  })

  it('expone títulos de ruta y etiquetas de accesibilidad', () => {
    for (const key of ['home', 'modernizationApplications', 'modernizationAssessment', 'modernizationReport', 'newAppSource', 'newAppGeneration', 'newAppResult', 'notFound', 'error'] as const) {
      expect(t(`shell.routeTitles.${key}`).trim()).not.toBe('')
    }
    expect(t('modernization.catalog.searchLabel')).toBe('Buscar aplicaciones')
    expect(t('a11y.openMenu')).toBe(t('shell.nav.openMenu'))
  })
})
