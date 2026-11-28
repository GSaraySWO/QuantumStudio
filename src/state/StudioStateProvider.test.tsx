import { render, renderHook, screen, act } from '@/test/render'
import type { ReactNode } from 'react'
import { StudioStateProvider, useModernizationDispatch, useModernizationState, useNewAppDispatch, useNewAppState } from './StudioStateProvider'
import { testLegacyApps as legacyApplications } from '@/test/legacyFixtures'

const wrapper = ({ children }: { children: ReactNode }) => <StudioStateProvider>{children}</StudioStateProvider>

function useBoth() {
  return {
    modernization: useModernizationState(),
    newApp: useNewAppState(),
    dispatchModernization: useModernizationDispatch(),
    dispatchNewApp: useNewAppDispatch(),
  }
}

describe('StudioStateProvider', () => {
  it('el estado sobrevive a un nuevo render y no escribe en almacenamiento', () => {
    const local = vi.spyOn(Storage.prototype, 'setItem')
    const { result, rerender } = renderHook(useBoth, { wrapper })
    const app = legacyApplications[0]!
    act(() => result.current.dispatchModernization({ type: 'SELECT_APPLICATION', application: app }))
    rerender()
    expect(result.current.modernization.selectedApplication).toBe(app)
    act(() => result.current.dispatchNewApp({ type: 'SELECT_TEMPLATE', templateId: 'crm' }))
    expect(result.current.newApp.selectedTemplateId).toBe('crm')
    expect(local).not.toHaveBeenCalled()
    expect(document.cookie).toBe('')
    local.mockRestore()
  })

  it('dos proveedores son independientes', () => {
    const first = renderHook(useBoth, { wrapper })
    const second = renderHook(useBoth, { wrapper })
    act(() => first.result.current.dispatchNewApp({ type: 'SELECT_TEMPLATE', templateId: 'crm' }))
    expect(first.result.current.newApp.selectedTemplateId).toBe('crm')
    expect(second.result.current.newApp.selectedTemplateId).toBeNull()
  })

  it('falla con un mensaje claro fuera del proveedor', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    function Probe() {
      useModernizationState()
      return null
    }
    expect(() => render(<Probe />)).toThrow(/StudioStateProvider/)
    spy.mockRestore()
    expect(screen).toBeDefined()
  })
})

