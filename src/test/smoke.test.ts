import fc from 'fast-check'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cn } from '@/utils/cn'

describe('Infraestructura de pruebas', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('resuelve el alias @/ ', () => {
    expect(cn('a', undefined, 'c')).toBe('a c')
  })

  it('cn resuelve conflictos de Tailwind (property test)', () => {
    fc.assert(
      fc.property(fc.constantFrom('p-1', 'p-2', 'p-4'), fc.constantFrom('p-3', 'p-5'), (a, b) => cn(a, b) === b),
    )
  })

  it('soporta temporizadores falsos', async () => {
    vi.useFakeTimers()
    const done = vi.fn()
    setTimeout(done, 1000)
    await vi.advanceTimersByTimeAsync(999)
    expect(done).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(done).toHaveBeenCalledOnce()
  })

  it('provee stubs de matchMedia y URL.createObjectURL', () => {
    expect(window.matchMedia('(min-width: 768px)').matches).toBe(false)
    expect(URL.createObjectURL(new Blob(['x']))).toBe('blob:mock-url')
  })
})
