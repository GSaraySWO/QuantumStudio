import fc from 'fast-check'
import { sourceKey } from '@/domain/source/sourceKey'
import type { ApplicationSource, TemplateId } from '@/types'
import { EMPTY_CUSTOM_DRAFT, initialNewAppState, newAppReducer } from './newAppReducer'
import { selectCanStartGeneration } from './selectors'

const template = (templateId: TemplateId): ApplicationSource => ({ kind: 'template', templateId })
const custom = (name: string): ApplicationSource => ({
  kind: 'custom',
  requirements: {
    name, description: 'Una descripción suficientemente larga', domain: 'finance',
    objectives: ['Objetivo uno'], features: ['Función uno'], userTypes: ['Analista'],
  },
})
const artifact = { type: 'ARTIFACT_FAILED', artifact: 'architecture', error: { code: 'NETWORK', retryable: true } } as const

describe('newAppReducer', () => {
  it('seleccionar una plantilla conserva el borrador personalizado y el cambio de modo también', () => {
    let s = newAppReducer(initialNewAppState(), { type: 'UPDATE_DRAFT', draft: { name: 'Mi app' } })
    s = newAppReducer(s, { type: 'SELECT_TEMPLATE', templateId: 'crm' })
    s = newAppReducer(s, { type: 'SET_MODE', mode: 'custom' })
    s = newAppReducer(s, { type: 'SET_MODE', mode: 'template' })
    expect(s.customDraft.name).toBe('Mi app')
    expect(s.selectedTemplateId).toBe('crm')
    expect(s.mode).toBe('template')
  })

  it('cambiar la fuente borra generación y artefactos; la misma fuente conserva la caché', () => {
    let s = newAppReducer(initialNewAppState(), { type: 'CONFIRM_SOURCE', source: template('crm') })
    s = newAppReducer(s, { type: 'GENERATION_START', runId: 1, stepIds: ['analyze-requirements'] })
    s = newAppReducer(s, artifact)
    const same = newAppReducer(s, { type: 'CONFIRM_SOURCE', source: template('crm') })
    expect(same).toBe(s)
    const changed = newAppReducer(s, { type: 'CONFIRM_SOURCE', source: template('inventory') })
    expect(changed.generation.status).toBe('idle')
    expect(changed.artifacts.architecture.status).toBe('idle')
    expect(changed.source).toEqual(template('inventory'))
  })

  it('solo hay una fuente activa tras cualquier secuencia de confirmaciones', () => {
    fc.assert(
      fc.property(fc.array(fc.constantFrom<ApplicationSource>(template('crm'), template('projects'), custom('App A'), custom('App B')), { maxLength: 12 }), (sources) => {
        const s = sources.reduce((state, source) => newAppReducer(state, { type: 'CONFIRM_SOURCE', source }), initialNewAppState())
        const last = sources.at(-1)
        expect(s.source === null ? null : sourceKey(s.source)).toBe(last ? sourceKey(last) : null)
      }),
    )
  })

  it('canStartGeneration depende del modo', () => {
    let s = initialNewAppState()
    expect(selectCanStartGeneration(s)).toBe(false)
    s = newAppReducer(s, { type: 'SELECT_TEMPLATE', templateId: 'crm' })
    expect(selectCanStartGeneration(s)).toBe(true)
    s = newAppReducer(s, { type: 'SET_MODE', mode: 'custom' })
    expect(selectCanStartGeneration(s)).toBe(false)
    s = newAppReducer(s, {
      type: 'UPDATE_DRAFT',
      draft: { name: 'Mi app', description: 'Una descripción suficientemente larga', domain: 'finance', objectives: ['Objetivo uno'], features: ['Función uno'], userTypes: ['Analista'] },
    })
    expect(selectCanStartGeneration(s)).toBe(false)
  })

  it('RESET restaura el estado inicial', () => {
    const s = newAppReducer(initialNewAppState(), { type: 'SELECT_TEMPLATE', templateId: 'crm' })
    expect(newAppReducer(s, { type: 'RESET' })).toEqual(initialNewAppState())
    expect(initialNewAppState().customDraft).toEqual(EMPTY_CUSTOM_DRAFT)
  })
})
