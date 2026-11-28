import { act, render, renderHook } from '@testing-library/react'
import { useEffect, type ReactNode } from 'react'
import { LOCALE_STORAGE_KEY, THEME_STORAGE_KEY } from '@/preferences/constants'
import { colorSchemeMock } from '@/test/colorSchemeMock'
import { createTestPreferences } from '@/test/preferencesFixtures'
import { createThrowingStorage } from '@/test/storageFakes'
import { createPreferencesStore } from '@/preferences/preferencesStore'
import { useLocale } from '@/hooks/useLocale'
import { useTheme } from '@/hooks/useTheme'
import type { Locale, ThemePreference } from '@/types/i18n'
import { LocaleProvider } from './LocaleProvider'
import { ThemeProvider } from './ThemeProvider'

const root = document.documentElement

function resetDom() {
  root.classList.remove('dark')
  delete root.dataset.theme
  root.style.colorScheme = ''
  root.lang = ''
}

describe('LocaleProvider y useLocale (tarea 20.7)', () => {
  afterEach(resetDom)

  function setup(locale: Locale = 'es', prefs = createTestPreferences({ locale })) {
    const wrapper = ({ children }: { children: ReactNode }) => (
      <LocaleProvider initialLocale={locale} store={prefs.store}>
        {children}
      </LocaleProvider>
    )
    return { ...renderHook(() => useLocale(), { wrapper }), prefs }
  }

  it('el primer render coincide con la instantánea y fija lang', () => {
    const { result } = setup('pt-BR')
    expect(result.current.locale).toBe('pt-BR')
    expect(result.current.info).toMatchObject({ nativeName: 'Português (Brasil)', intlTag: 'pt-BR' })
    expect(result.current.locales.map((l) => l.id)).toEqual(['es', 'en', 'pt-BR'])
    expect(root.lang).toBe('pt-BR')
  })

  it('setLocale actualiza lang y escribe solo la clave de idioma', () => {
    const { result, prefs } = setup()
    act(() => result.current.setLocale('en'))
    expect(result.current.locale).toBe('en')
    expect(root.lang).toBe('en')
    expect(prefs.storage.writes).toEqual([[LOCALE_STORAGE_KEY, 'en']])
  })

  it('rechaza un valor inválido', () => {
    const { result, prefs } = setup()
    // @ts-expect-error valor fuera de la enumeración
    act(() => result.current.setLocale('fr'))
    expect(result.current.locale).toBe('es')
    expect(prefs.storage.writes).toEqual([])
  })

  it('con fallo de almacenamiento conserva la elección durante la sesión', () => {
    const store = createPreferencesStore(createThrowingStorage('setItem'))
    const { result } = setup('es', { ...createTestPreferences(), store })
    act(() => result.current.setLocale('en'))
    expect(result.current.locale).toBe('en')
    expect(store.read().locale).toBe('en')
  })

  it('la identidad del valor es estable y no se remonta ningún consumidor', () => {
    const prefs = createTestPreferences()
    let mounts = 0
    function Consumer() {
      useEffect(() => {
        mounts += 1
      }, [])
      return <span>{useLocale().locale}</span>
    }
    const { rerender } = render(
      <LocaleProvider initialLocale="es" store={prefs.store}>
        <Consumer />
      </LocaleProvider>,
    )
    const hook = renderHook(() => useLocale(), {
      wrapper: ({ children }) => (
        <LocaleProvider initialLocale="es" store={prefs.store}>
          {children}
        </LocaleProvider>
      ),
    })
    const first = hook.result.current
    hook.rerender()
    expect(hook.result.current).toBe(first)
    rerender(
      <LocaleProvider initialLocale="es" store={prefs.store}>
        <Consumer />
      </LocaleProvider>,
    )
    expect(mounts).toBe(1)
  })

  it('useLocale falla con un mensaje claro fuera del proveedor', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useLocale())).toThrow(/LocaleProvider/)
    spy.mockRestore()
  })
})

describe('ThemeProvider y useTheme (tarea 20.8)', () => {
  afterEach(resetDom)

  function setup(theme: ThemePreference, systemDark: boolean, api: 'modern' | 'legacy' | 'absent' = 'modern') {
    const mock = colorSchemeMock({ dark: systemDark, api })
    const prefs = createTestPreferences({ theme, systemPrefersDark: systemDark })
    let mounts = 0
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ThemeProvider initialPreference={theme} initialSystemPrefersDark={systemDark} store={prefs.store}>
        {children}
      </ThemeProvider>
    )
    const hook = renderHook(
      () => {
        useEffect(() => {
          mounts += 1
        }, [])
        return useTheme()
      },
      { wrapper },
    )
    return { mock, prefs, ...hook, mounts: () => mounts }
  }

  it('con system sigue los cambios del sistema sin remontar', () => {
    const { result, mock, mounts } = setup('system', false)
    expect(root.dataset.theme).toBe('light')
    act(() => mock.setDark(true))
    expect(result.current.resolved).toBe('dark')
    expect(root.classList.contains('dark')).toBe(true)
    expect(root.dataset.theme).toBe('dark')
    expect(root.style.colorScheme).toBe('dark')
    act(() => mock.setDark(false))
    expect(root.dataset.theme).toBe('light')
    expect(mounts()).toBe(1)
  })

  it.each<ThemePreference>(['light', 'dark'])('con %s ignora los cambios del sistema (caso límite 20)', (theme) => {
    const { result, mock } = setup(theme, false)
    act(() => mock.setDark(true))
    expect(result.current.resolved).toBe(theme)
    act(() => mock.setDark(false))
    expect(result.current.resolved).toBe(theme)
    expect(root.dataset.theme).toBe(theme)
  })

  it('setPreference aplica los atributos de forma síncrona y persiste solo la clave de tema', () => {
    vi.useFakeTimers()
    try {
      const { result, prefs } = setup('light', false)
      act(() => {
        result.current.setPreference('dark')
        // Dentro de la misma llamada, sin avanzar temporizadores ni esperar al render.
        expect(root.dataset.theme).toBe('dark')
        expect(root.classList.contains('dark')).toBe(true)
        expect(root.style.colorScheme).toBe('dark')
      })
      expect(prefs.storage.writes).toEqual([[THEME_STORAGE_KEY, 'dark']])
    } finally {
      vi.useRealTimers()
    }
  })

  it('ignora una preferencia inválida', () => {
    const { result, prefs } = setup('light', false)
    // @ts-expect-error valor fuera de la enumeración
    act(() => result.current.setPreference('sepia'))
    expect(result.current.preference).toBe('light')
    expect(prefs.storage.writes).toEqual([])
  })

  it('funciona con la API heredada addListener y retira el oyente al desmontar', () => {
    const { result, mock, unmount } = setup('system', false, 'legacy')
    expect(mock.listenerCount()).toBe(1)
    act(() => mock.setDark(true))
    expect(result.current.resolved).toBe('dark')
    unmount()
    expect(mock.listenerCount()).toBe(0)
  })

  it('retira el oyente moderno al desmontar', () => {
    const { mock, unmount } = setup('system', false)
    expect(mock.listenerCount()).toBe(1)
    unmount()
    expect(mock.listenerCount()).toBe(0)
  })

  it('sin matchMedia resuelve claro y no falla', () => {
    const { result } = setup('system', false, 'absent')
    expect(result.current.resolved).toBe('light')
  })

  it('con fallo de almacenamiento conserva la elección durante la sesión', () => {
    colorSchemeMock({ dark: false })
    const store = createPreferencesStore(createThrowingStorage('quota'))
    const { result } = renderHook(() => useTheme(), {
      wrapper: ({ children }) => (
        <ThemeProvider initialPreference="system" initialSystemPrefersDark={false} store={store}>
          {children}
        </ThemeProvider>
      ),
    })
    act(() => result.current.setPreference('dark'))
    expect(result.current.preference).toBe('dark')
    expect(store.read().theme).toBe('dark')
  })

  it('useTheme falla con un mensaje claro fuera del proveedor', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useTheme())).toThrow(/ThemeProvider/)
    spy.mockRestore()
  })
})
