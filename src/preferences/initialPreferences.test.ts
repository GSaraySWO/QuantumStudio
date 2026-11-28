import { colorSchemeMock } from '@/test/colorSchemeMock'
import { createMemoryStorage, createThrowingStorage } from '@/test/storageFakes'
import type { ResolvedTheme, ThemePreference } from '@/types/i18n'
import { LOCALE_STORAGE_KEY, THEME_STORAGE_KEY } from './constants'
import { getPublishedSnapshot, initializePreferences, resetPublishedSnapshot } from './initialPreferences'
import { createPreferencesStore } from './preferencesStore'

const root = document.documentElement

function reset() {
  resetPublishedSnapshot()
  root.classList.remove('dark')
  delete root.dataset.theme
  root.style.colorScheme = ''
  root.lang = ''
}

type Stored = 'light' | 'dark' | 'system' | 'invalid' | 'missing' | 'throwing'

function storeFor(stored: Stored) {
  if (stored === 'throwing') return createPreferencesStore(createThrowingStorage('getter'))
  const initial: Record<string, string> = {}
  if (stored !== 'missing') initial[THEME_STORAGE_KEY] = stored === 'invalid' ? 'sepia' : stored
  const storage = createMemoryStorage(initial)
  return createPreferencesStore(() => storage)
}

function expectedTheme(stored: Stored, systemDark: boolean): { pref: ThemePreference; resolved: ResolvedTheme } {
  const pref: ThemePreference = stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system'
  const resolved: ResolvedTheme = pref === 'dark' ? 'dark' : pref === 'light' ? 'light' : systemDark ? 'dark' : 'light'
  return { pref, resolved }
}

describe('initializePreferences (design 23.3, 14.11)', () => {
  beforeEach(reset)
  afterEach(reset)

  const stored: Stored[] = ['light', 'dark', 'system', 'invalid', 'missing', 'throwing']
  for (const s of stored) {
    for (const systemDark of [false, true]) {
      it(`guardado=${s}, sistema=${systemDark ? 'oscuro' : 'claro'}`, () => {
        colorSchemeMock({ dark: systemDark })
        const snapshot = initializePreferences({ store: storeFor(s) })
        const { pref, resolved } = expectedTheme(s, systemDark)
        expect(root.dataset.theme).toBe(resolved)
        expect(root.classList.contains('dark')).toBe(resolved === 'dark')
        expect(root.style.colorScheme).toBe(resolved)
        expect(root.lang).toBe('es')
        expect(snapshot).toEqual({
          preferences: { theme: pref, locale: 'es' },
          resolvedTheme: resolved,
          systemPrefersDark: systemDark,
        })
        expect(Object.isFrozen(snapshot)).toBe(true)
      })
    }
  }

  it('aplica el idioma guardado a lang', () => {
    const storage = createMemoryStorage({ [LOCALE_STORAGE_KEY]: 'pt-BR' })
    initializePreferences({ store: createPreferencesStore(() => storage) })
    expect(root.lang).toBe('pt-BR')
  })

  it('una segunda llamada devuelve la misma instantánea sin otra escritura en el DOM', () => {
    colorSchemeMock({ dark: true })
    const first = initializePreferences({ store: storeFor('system') })
    const spy = vi.spyOn(root.classList, 'toggle')
    const second = initializePreferences({ store: storeFor('light') })
    expect(second).toBe(first)
    expect(getPublishedSnapshot()).toBe(first)
    expect(spy).not.toHaveBeenCalled()
    expect(root.dataset.theme).toBe('dark')
    spy.mockRestore()
  })

  it('solo lee las dos claves de preferencias', () => {
    const storage = createMemoryStorage()
    const reads: string[] = []
    const getItem = storage.getItem.bind(storage)
    storage.getItem = (key: string) => (reads.push(key), getItem(key))
    initializePreferences({ store: createPreferencesStore(() => storage) })
    expect(reads.sort()).toEqual([LOCALE_STORAGE_KEY, THEME_STORAGE_KEY].sort())
  })
})
