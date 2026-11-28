import { testLegacyApps as legacyApplications } from '@/test/legacyFixtures'
import { initialModernizationState, modernizationReducer } from './modernizationReducer'
import { selectCanStartAssessment, selectFilteredApplications, selectIsSelectedHidden } from './selectors'

const [first, second] = legacyApplications
if (!first || !second) throw new Error('Se necesitan al menos dos aplicaciones de ejemplo')

describe('modernizationReducer', () => {
  it('conserva la selección aunque los filtros la oculten y lo indica', () => {
    let s = modernizationReducer(initialModernizationState(), { type: 'SELECT_APPLICATION', application: first })
    s = modernizationReducer(s, { type: 'SET_FILTERS', filters: { search: 'zzz-sin-resultados' } })
    expect(s.selectedApplication).toBe(first)
    expect(selectFilteredApplications(legacyApplications, s)).toHaveLength(0)
    expect(selectIsSelectedHidden(legacyApplications, s)).toBe(true)
    expect(selectCanStartAssessment(s)).toBe(true)
    s = modernizationReducer(s, { type: 'CLEAR_FILTERS' })
    expect(selectIsSelectedHidden(legacyApplications, s)).toBe(false)
  })

  it('una selección nueva reemplaza la anterior y limpia evaluación e informe', () => {
    let s = modernizationReducer(initialModernizationState(), { type: 'SELECT_APPLICATION', application: first })
    s = modernizationReducer(s, { type: 'ASSESSMENT_START', runId: 1, stepIds: ['read-source-code'] })
    s = modernizationReducer(s, { type: 'REPORT_FAILED', error: { code: 'NETWORK', retryable: true } })
    expect(s.assessment.status).toBe('running')
    const same = modernizationReducer(s, { type: 'SELECT_APPLICATION', application: first })
    expect(same).toBe(s)
    s = modernizationReducer(s, { type: 'SELECT_APPLICATION', application: second })
    expect(s.selectedApplication).toBe(second)
    expect(s.assessment.status).toBe('idle')
    expect(s.report.status).toBe('idle')
  })

  it('RESET restaura el estado inicial', () => {
    const s = modernizationReducer(initialModernizationState(), { type: 'SELECT_APPLICATION', application: first })
    expect(modernizationReducer(s, { type: 'RESET' })).toEqual(initialModernizationState())
  })

  it('delegar acciones inválidas de la evaluación no cambia el estado', () => {
    const s = initialModernizationState()
    expect(modernizationReducer(s, { type: 'ASSESSMENT_RETRY', runId: 3 })).toBe(s)
  })
})

