import { createContext, useCallback, useEffect, useLayoutEffect, useMemo, useState, type ReactNode } from 'react'
import { isThemePreference } from '@/preferences/constants'
import type { PreferencesStore } from '@/preferences/preferencesStore'
import { DARK_MEDIA_QUERY, applyThemeToDocument, resolveTheme } from '@/preferences/theme'
import type { ResolvedTheme, ThemePreference } from '@/types/i18n'

export interface ThemeContextValue {
  preference: ThemePreference
  resolved: ResolvedTheme
  setPreference: (next: ThemePreference) => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

interface ThemeProviderProps {
  initialPreference: ThemePreference
  initialSystemPrefersDark: boolean
  store: PreferencesStore
  children: ReactNode
}

type LegacyMediaQueryList = MediaQueryList & {
  addListener?: (listener: (event: MediaQueryListEvent) => void) => void
  removeListener?: (listener: (event: MediaQueryListEvent) => void) => void
}

/**
 * Dueño de todo cambio de tema posterior a la inicialización (design 23.2): selección de la persona usuaria
 * y cambios del sistema operativo. Usa las mismas funciones `resolveTheme` y `applyThemeToDocument` que
 * `initializePreferences()`. No repite la inicialización ni define transiciones.
 */
export function ThemeProvider({ initialPreference, initialSystemPrefersDark, store, children }: ThemeProviderProps) {
  const [preference, setPreferenceState] = useState<ThemePreference>(initialPreference)
  const [systemPrefersDark, setSystemPrefersDark] = useState(initialSystemPrefersDark)
  const resolved = resolveTheme(preference, systemPrefersDark)

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    let query: LegacyMediaQueryList
    try {
      query = window.matchMedia(DARK_MEDIA_QUERY) as LegacyMediaQueryList
    } catch {
      return
    }
    if (!query) return
    // Se vuelve a leer la consulta: algunos motores antiguos llaman al oyente sin un evento.
    const onChange = () => setSystemPrefersDark(query.matches === true)
    if (typeof query.addEventListener === 'function') {
      query.addEventListener('change', onChange)
      return () => query.removeEventListener('change', onChange)
    }
    query.addListener?.(onChange)
    return () => query.removeListener?.(onChange)
  }, [])

  useLayoutEffect(() => {
    applyThemeToDocument(resolved)
  }, [resolved])

  const setPreference = useCallback(
    (next: ThemePreference) => {
      if (!isThemePreference(next)) return
      setPreferenceState(next)
      // Aplicación síncrona: el siguiente cuadro ya muestra el tema nuevo (Req 23.8).
      applyThemeToDocument(resolveTheme(next, systemPrefersDark))
      store.writeTheme(next)
    },
    [store, systemPrefersDark],
  )

  const value = useMemo<ThemeContextValue>(
    () => ({ preference, resolved, setPreference }),
    [preference, resolved, setPreference],
  )
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
