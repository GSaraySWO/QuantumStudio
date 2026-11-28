/** Dobles de `Storage` para pruebas de preferencias (design 14.10). */

export class MemoryStorage implements Storage {
  private data = new Map<string, string>()
  readonly writes: Array<[string, string]> = []
  get length() {
    return this.data.size
  }
  clear() {
    this.data.clear()
  }
  getItem(key: string) {
    return this.data.get(key) ?? null
  }
  key(index: number) {
    return [...this.data.keys()][index] ?? null
  }
  removeItem(key: string) {
    this.data.delete(key)
  }
  setItem(key: string, value: string) {
    this.writes.push([key, value])
    this.data.set(key, String(value))
  }
  keys() {
    return [...this.data.keys()]
  }
}

export function createMemoryStorage(initial: Record<string, string> = {}): MemoryStorage {
  const storage = new MemoryStorage()
  for (const [key, value] of Object.entries(initial)) storage.setItem(key, value)
  storage.writes.length = 0
  return storage
}

export type ThrowingMode = 'getter' | 'getItem' | 'setItem' | 'quota' | 'undefined'

/** Devuelve un acceso que falla de la manera indicada. `getter` lanza al leer la propiedad. */
export function createThrowingStorage(mode: ThrowingMode): () => Storage | undefined {
  const securityError = () => new DOMException('The operation is insecure.', 'SecurityError')
  if (mode === 'getter') {
    return () => {
      throw securityError()
    }
  }
  if (mode === 'undefined') return () => undefined
  const storage = createMemoryStorage()
  if (mode === 'getItem') {
    storage.getItem = () => {
      throw securityError()
    }
  } else {
    storage.setItem = () => {
      throw mode === 'quota' ? new DOMException('Quota exceeded', 'QuotaExceededError') : securityError()
    }
  }
  return () => storage
}
