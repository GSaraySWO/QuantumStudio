import { useEffect, useRef } from 'react'
import { useLocale } from '@/hooks/useLocale'
import { useTheme } from '@/hooks/useTheme'
import { useAnnounce } from './LiveAnnouncerProvider'

/**
 * Anuncia los cambios de idioma y de tema (design 18.6, 24.3). No renderiza nada. Tras el primer render envía un
 * mensaje cortés por cambio, resuelto con el traductor del idioma nuevo. Nunca mueve el foco y no reenvía mensajes
 * de la simulación. En cambios rápidos, la región viva conserva solo el último mensaje.
 */
export function PreferenceAnnouncer() {
  const { locale, info, t } = useLocale()
  const { preference, resolved } = useTheme()
  const announce = useAnnounce()
  const previous = useRef<{ locale: string; preference: string; resolved: string } | null>(null)

  useEffect(() => {
    const last = previous.current
    previous.current = { locale, preference, resolved }
    if (!last) return
    if (last.locale !== locale) {
      announce(t('a11y.localeChanged', { language: info.nativeName }))
      return
    }
    if (last.preference !== preference || last.resolved !== resolved) {
      const theme = t(`shell.preferences.themeOptions.${preference}`)
      announce(
        preference === 'system'
          ? t('a11y.themeChangedSystem', { theme, resolved: t(`shell.preferences.resolvedTheme.${resolved}`) })
          : t('a11y.themeChanged', { theme }),
      )
    }
  }, [locale, info, t, preference, resolved, announce])

  return null
}
