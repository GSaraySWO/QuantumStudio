import { initialNewAppState, newAppReducer, selectActiveSourceLabel, selectIsRunning, initialSimulationState } from '@/state'
import type { ApplicationTemplate } from '@/types'

const templates = [{ id: 'crm', nameKey: 'newapp.templates.crm.name' }] as unknown as ApplicationTemplate[]

describe('selectores de nueva aplicación', () => {
  it('selectActiveSourceLabel usa la plantilla elegida o el nombre recortado del borrador', () => {
    let state = initialNewAppState()
    expect(selectActiveSourceLabel(state, templates)).toBeNull()
    state = newAppReducer(state, { type: 'SELECT_TEMPLATE', templateId: 'crm' })
    expect(selectActiveSourceLabel(state, templates)).toEqual({ key: 'newapp.templates.crm.name' })
    state = newAppReducer(state, { type: 'SET_MODE', mode: 'custom' })
    expect(selectActiveSourceLabel(state, templates)).toBeNull()
    state = newAppReducer(state, { type: 'UPDATE_DRAFT', draft: { name: '  Mi app  ' } })
    expect(selectActiveSourceLabel(state, templates)).toBe('Mi app')
  })

  it('selectIsRunning solo es verdadero mientras la simulación está en ejecución', () => {
    const idle = initialSimulationState()
    expect(selectIsRunning(idle)).toBe(false)
    expect(selectIsRunning({ ...idle, status: 'running' })).toBe(true)
    expect(selectIsRunning({ ...idle, status: 'failed' })).toBe(false)
  })
})
