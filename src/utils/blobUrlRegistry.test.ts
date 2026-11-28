import { BlobUrlRegistry } from './blobUrlRegistry'

function setup() {
  let counter = 0
  const api = { createObjectURL: vi.fn(() => `blob:${++counter}`), revokeObjectURL: vi.fn() }
  return { api, registry: new BlobUrlRegistry(api, 30_000) }
}

describe('BlobUrlRegistry', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('crea un Blob text/html y reutiliza una sola URL por aplicación', () => {
    const { api, registry } = setup()
    expect(registry.getOrCreateUrl('a', '<p>x</p>')).toBe('blob:1')
    expect(registry.getOrCreateUrl('a', '<p>x</p>')).toBe('blob:1')
    expect(api.createObjectURL).toHaveBeenCalledTimes(1)
    const blob = (api.createObjectURL.mock.calls[0] as unknown as [Blob])[0]
    expect(blob.type).toMatch(/^text\/html/)
  })

  it('revoca tras la espera y solo entonces', () => {
    const { api, registry } = setup()
    registry.getOrCreateUrl('a', 'x')
    registry.revokeAfter('a')
    vi.advanceTimersByTime(29_999)
    expect(api.revokeObjectURL).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(api.revokeObjectURL).toHaveBeenCalledWith('blob:1')
    expect(registry.size).toBe(0)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('revoca la URL anterior cuando cambia el HTML y volver a pedirla cancela la revocación', () => {
    const { api, registry } = setup()
    registry.getOrCreateUrl('a', 'uno')
    expect(registry.getOrCreateUrl('a', 'dos')).toBe('blob:2')
    expect(api.revokeObjectURL).toHaveBeenCalledWith('blob:1')
    registry.revokeAfter('a')
    registry.getOrCreateUrl('a', 'dos')
    vi.advanceTimersByTime(60_000)
    expect(api.revokeObjectURL).toHaveBeenCalledTimes(1)
  })

  it('revokeAll limpia todo', () => {
    const { api, registry } = setup()
    registry.getOrCreateUrl('a', 'x')
    registry.getOrCreateUrl('b', 'y')
    registry.revokeAll()
    expect(api.revokeObjectURL).toHaveBeenCalledTimes(2)
    expect(registry.size).toBe(0)
  })
})
