import { createMemoryStorage, createThrowingStorage, type ThrowingMode } from '@/test/storageFakes'
import { LOCALE_STORAGE_KEY, THEME_STORAGE_KEY } from './constants'
import { createPreferencesStore } from './preferencesStore'

describe('PreferencesStore (design 18.3)', () => {
  it('lee valores válidos', () => {
    const storage = createMemoryStorage({ [THEME_STORAGE_KEY]: 'dark', [LOCALE_STORAGE_KEY]: 'pt-BR' })
    expect(createPreferencesStore(() => storage).read()).toEqual({ theme: 'dark', locale: 'pt-BR' })
  })

  it.each([
    ['ausentes', {}],
    ['desconocidos', { [THEME_STORAGE_KEY]: 'sepia', [LOCALE_STORAGE_KEY]: 'fr' }],
    ['en mayúsculas', { [THEME_STORAGE_KEY]: 'DARK', [LOCALE_STORAGE_KEY]: 'EN' }],
    ['JSON', { [THEME_STORAGE_KEY]: '"dark"', [LOCALE_STORAGE_KEY]: '{"a":1}' }],
  ])('valores %s dan system y es', (_name, initial) => {
    const storage = createMemoryStorage(initial)
    expect(createPreferencesStore(() => storage).read()).toEqual({ theme: 'system', locale: 'es' })
  })

  it('escribe solo las dos claves con cadenas simples', () => {
    const storage = createMemoryStorage()
    const store = createPreferencesStore(() => storage)
    store.writeTheme('light')
    store.writeLocale('en')
    expect(storage.writes).toEqual([
      [THEME_STORAGE_KEY, 'light'],
      [LOCALE_STORAGE_KEY, 'en'],
    ])
    expect(storage.keys().sort()).toEqual([LOCALE_STORAGE_KEY, THEME_STORAGE_KEY].sort())
  })

  it('ignora valores no enumerados', () => {
    const storage = createMemoryStorage()
    const store = createPreferencesStore(() => storage)
    // @ts-expect-error valor fuera de la enumeración
    store.writeTheme('sepia')
    // @ts-expect-error valor fuera de la enumeración
    store.writeLocale('fr')
    expect(storage.writes).toEqual([])
    expect(store.read()).toEqual({ theme: 'system', locale: 'es' })
  })

  it.each<ThrowingMode>(['getter', 'getItem', 'setItem', 'quota', 'undefined'])(
    'con almacenamiento defectuoso (%s) lee los valores por defecto, no lanza y conserva la elección en memoria',
    (mode) => {
      const store = createPreferencesStore(createThrowingStorage(mode))
      expect(store.read()).toEqual({ theme: 'system', locale: 'es' })
      expect(() => store.writeTheme('dark')).not.toThrow()
      expect(() => store.writeLocale('en')).not.toThrow()
      expect(store.read()).toEqual({ theme: 'dark', locale: 'en' })
    },
  )

  it('un evento storage no cambia nada y subscribe devuelve una función vacía', () => {
    const storage = createMemoryStorage({ [THEME_STORAGE_KEY]: 'light' })
    const store = createPreferencesStore(() => storage)
    const listener = vi.fn()
    const unsubscribe = store.subscribe?.(listener)
    expect(unsubscribe).toBeTypeOf('function')
    storage.setItem(THEME_STORAGE_KEY, 'dark')
    window.dispatchEvent(new StorageEvent('storage', { key: THEME_STORAGE_KEY, newValue: 'dark' }))
    expect(listener).not.toHaveBeenCalled()
    expect(() => unsubscribe?.()).not.toThrow()
  })
})
