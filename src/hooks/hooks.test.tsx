import { act, render, renderHook, screen } from '@/test/render'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LiveAnnouncerProvider, ServicesProvider, useAnnounce, useServices } from '@/app/providers'
import type { Services } from '@/services/contracts'
import { matchMediaMock } from '@/test/matchMedia'
import type { ServiceError } from '@/types'
import { useAsyncResource } from './useAsyncResource'
import { useBreakpoint } from './useBreakpoint'
import { useReducedMotion } from './useReducedMotion'
const delay = <T,>(ms: number, value: T, signal?: AbortSignal) =>
  new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => resolve(value), ms)
    signal?.addEventListener('abort', () => {
      clearTimeout(timer)
      reject({ code: 'ABORTED', retryable: false } satisfies ServiceError)
    })
  })
describe('useAsyncResource (Task 4.5)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })
  it('pasa de loading a success con los datos', async () => {
    const load = vi.fn(({ signal }: { signal?: AbortSignal }) => delay(500, 'datos', signal))
    const { result } = renderHook(() => useAsyncResource(load))
    expect(result.current.status).toBe('loading')
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500)
    })
    expect(result.current).toMatchObject({ status: 'success', data: 'datos', error: null })
  })
  it('expone el error tipado y permite reintentar con éxito', async () => {
    const error: ServiceError = { code: 'NETWORK', retryable: true }
    const load = vi
      .fn<(o: { signal?: AbortSignal }) => Promise<string>>()
      .mockRejectedValueOnce(error)
      .mockResolvedValueOnce('ok')
    const { result } = renderHook(() => useAsyncResource(load))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })
    expect(result.current).toMatchObject({ status: 'error', error })
    act(() => result.current.reload())
    expect(result.current.status).toBe('loading')
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })
    expect(result.current).toMatchObject({ status: 'success', data: 'ok' })
    expect(load).toHaveBeenCalledTimes(2)
  })
  it('convierte rechazos desconocidos en un error UNKNOWN en español', async () => {
    const load = vi.fn().mockRejectedValue(new Error('boom'))
    const { result } = renderHook(() => useAsyncResource<string>(load))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })
    expect(result.current.error).toMatchObject({ code: 'UNKNOWN', retryable: true })
  })
  it('aborta la solicitud al desmontar y no actualiza el estado', async () => {
    let received: AbortSignal | undefined
    const load = vi.fn(({ signal }: { signal?: AbortSignal }) => {
      received = signal
      return delay(1000, 'tarde', signal)
    })
    const { unmount } = renderHook(() => useAsyncResource(load))
    expect(received?.aborted).toBe(false)
    unmount()
    expect(received?.aborted).toBe(true)
    expect(vi.getTimerCount()).toBe(0)
  })
  it('ignora el error ABORTED: permanece en loading', async () => {
    const load = vi.fn().mockRejectedValue({ code: 'ABORTED', retryable: false } satisfies ServiceError)
    const { result } = renderHook(() => useAsyncResource<string>(load))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })
    expect(result.current.status).toBe('loading')
    expect(result.current.error).toBeNull()
  })
  it('al cambiar `load` descarta el resultado anterior y recarga', async () => {
    const first = vi.fn(({ signal }: { signal?: AbortSignal }) => delay(100, 'A', signal))
    const second = vi.fn(({ signal }: { signal?: AbortSignal }) => delay(100, 'B', signal))
    const { result, rerender } = renderHook(({ load }) => useAsyncResource(load), { initialProps: { load: first } })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100)
    })
    expect(result.current.data).toBe('A')
    rerender({ load: second })
    expect(result.current).toMatchObject({ status: 'loading', data: null })
    await act(async () => {
      await vi.advanceTimersByTimeAsync(100)
    })
    expect(result.current.data).toBe('B')
  })
})
describe('useBreakpoint', () => {
  it.each([
    [320, 'mobile'],
    [375, 'mobile'],
    [767, 'mobile'],
    [768, 'tablet'],
    [1023, 'tablet'],
    [1024, 'desktop'],
    [1280, 'desktop'],
  ] as const)('con %i px devuelve %s en el primer render', (width, expected) => {
    matchMediaMock(width)
    const { result } = renderHook(() => useBreakpoint())
    expect(result.current).toBe(expected)
  })
  it('cambia al redimensionar (320, 768, 1024)', () => {
    const media = matchMediaMock(320)
    const { result } = renderHook(() => useBreakpoint())
    expect(result.current).toBe('mobile')
    act(() => media.setWidth(768))
    expect(result.current).toBe('tablet')
    act(() => media.setWidth(1024))
    expect(result.current).toBe('desktop')
    act(() => media.setWidth(320))
    expect(result.current).toBe('mobile')
  })
})
describe('useReducedMotion', () => {
  it('refleja la preferencia y reacciona a sus cambios', () => {
    const media = matchMediaMock(1024, { reducedMotion: false })
    const { result } = renderHook(() => useReducedMotion())
    expect(result.current).toBe(false)
    act(() => media.setReducedMotion(true))
    expect(result.current).toBe(true)
  })
})
describe('LiveAnnouncerProvider', () => {
  function Button({ text, politeness }: { text: string; politeness?: 'polite' | 'assertive' }) {
    const announce = useAnnounce()
    return (
      <button type="button" onClick={() => announce(text, politeness)}>
        anunciar
      </button>
    )
  }
  it('los anuncios llegan a la región cortés y a la asertiva', async () => {
    const user = userEvent.setup()
    const { rerender } = render(
      <LiveAnnouncerProvider>
        <Button text="Paso 2 en curso" />
      </LiveAnnouncerProvider>,
    )
    await user.click(screen.getByRole('button'))
    expect(screen.getByRole('status')).toHaveTextContent('Paso 2 en curso')
    rerender(
      <LiveAnnouncerProvider>
        <Button text="Falló la simulación" politeness="assertive" />
      </LiveAnnouncerProvider>,
    )
    await user.click(screen.getByRole('button'))
    expect(screen.getByRole('alert')).toHaveTextContent('Falló la simulación')
  })
  it('un mensaje repetido se vuelve a anunciar (el contenido cambia)', async () => {
    const user = userEvent.setup()
    render(
      <LiveAnnouncerProvider>
        <Button text="Igual" />
      </LiveAnnouncerProvider>,
    )
    await user.click(screen.getByRole('button'))
    const first = screen.getByRole('status').textContent
    await user.click(screen.getByRole('button'))
    expect(screen.getByRole('status').textContent).not.toBe(first)
  })
  it('las regiones existen antes del primer anuncio', () => {
    render(<LiveAnnouncerProvider>contenido</LiveAnnouncerProvider>)
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    expect(screen.getByRole('alert')).toBeEmptyDOMElement()
  })
  it('useAnnounce sin proveedor lanza un error claro', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useAnnounce())).toThrow(/LiveAnnouncerProvider/)
    vi.restoreAllMocks()
  })
})
describe('ServicesProvider', () => {
  it('entrega los servicios inyectados', () => {
    const services = { modernization: {} } as unknown as Services
    const { result } = renderHook(() => useServices(), {
      wrapper: ({ children }) => <ServicesProvider services={services}>{children}</ServicesProvider>,
    })
    expect(result.current).toBe(services)
  })
  it('useServices sin proveedor lanza un error claro', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useServices())).toThrow(/ServicesProvider/)
    vi.restoreAllMocks()
  })
})
