/** Resolución y aplicación del tema (design 23.1, 23.4). Funciones puras o de DOM, sin React. */
import type { ResolvedTheme, ThemePreference } from '@/types/i18n'

/** Consulta de medios del sistema operativo para el tema oscuro. */
export const DARK_MEDIA_QUERY = '(prefers-color-scheme: dark)'

/** Resuelve la preferencia contra el sistema operativo. Un valor desconocido se trata como claro. */
export function resolveTheme(preference: ThemePreference, systemPrefersDark: boolean): ResolvedTheme {
  if (preference === 'dark') return 'dark'
  if (preference === 'light') return 'light'
  return systemPrefersDark ? 'dark' : 'light'
}

/** Lee la preferencia de color del sistema. Sin `matchMedia` o si falla, devuelve `false` (claro). */
export function readSystemPrefersDark(): boolean {
  try {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
    return window.matchMedia(DARK_MEDIA_QUERY).matches === true
  } catch {
    return false
  }
}

/** Aplica juntos `html.dark`, `html[data-theme]` y `color-scheme`. Es idempotente. */
export function applyThemeToDocument(resolved: ResolvedTheme): void {
  const root = document.documentElement
  root.classList.toggle('dark', resolved === 'dark')
  root.dataset.theme = resolved
  root.style.colorScheme = resolved
}
