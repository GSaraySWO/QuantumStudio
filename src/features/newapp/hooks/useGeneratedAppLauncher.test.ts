import { act, renderHook } from '@testing-library/react'
import type { GeneratedApplication } from '@/types'
import { BlobUrlRegistry } from '@/utils/blobUrlRegistry'
import { OPEN_LOCK_MS, useGeneratedAppLauncher } from './useGeneratedAppLauncher'

const app: GeneratedApplication = {
  id: 'app-1', sourceKey: 'template:crm', sourceKind: 'template', name: 'CRM', description: 'd',
  viewNames: ['a', 'b', 'c'], html: '<html></html>', filename: 'crm.html', sizeBytes: 10, generatorVersion: '1',
}

function setup() {
  let counter = 0
  const api = { createObjectURL: vi.fn(() => `blob:${++counter}`), revokeObjectURL: vi.fn() }
  const registry = new BlobUrlRegistry(api, 30_000)
  const hook = renderHook(() => useGeneratedAppLauncher(app, registry))
  return { api, registry, ...hook }
}

describe('useGeneratedAppLauncher', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('abre una sola vez ante una doble activación, limpia opener y revoca a los 30 s incluso tras desmontar', () => {
    const opened = { opener: 'studio' }
    const open = vi.fn(() => opened)
    vi.stubGlobal('open', open)
    const { api, result, unmount } = setup()
    act(() => {
      result.current.open()
      result.current.open()
    })
    expect(open).toHaveBeenCalledTimes(1)
    expect(api.createObjectURL).toHaveBeenCalledTimes(1)
    expect(opened.opener).toBeNull()
    expect(result.current.status).toBe('opened')
    unmount()
    vi.advanceTimersByTime(29_999)
    expect(api.revokeObjectURL).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(api.revokeObjectURL).toHaveBeenCalledTimes(1)
  })

  it('si el navegador bloquea la ventana informa el estado y revoca la URL de inmediato', () => {
    vi.stubGlobal('open', vi.fn(() => null))
    const { api, result } = setup()
    act(() => result.current.open())
    expect(result.current.status).toBe('blocked')
    expect(api.revokeObjectURL).toHaveBeenCalledTimes(1)
  })

  it('permite abrir de nuevo cuando termina el bloqueo', () => {
    const open = vi.fn(() => ({ opener: null }))
    vi.stubGlobal('open', open)
    const { result } = setup()
    act(() => result.current.open())
    act(() => {
      vi.advanceTimersByTime(OPEN_LOCK_MS)
    })
    act(() => result.current.open())
    expect(open).toHaveBeenCalledTimes(2)
  })

  it('la descarga usa su propia URL y la revoca', () => {
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    const { api, result } = setup()
    act(() => result.current.download())
    expect(click).toHaveBeenCalledTimes(1)
    vi.advanceTimersByTime(1000)
    expect(api.revokeObjectURL).toHaveBeenCalledTimes(1)
    click.mockRestore()
  })
})
