import { act, render, screen } from '@testing-library/react'
import { useEffect } from 'react'
import { useLocale } from '@/hooks/useLocale'
import { createTestPreferences } from '@/test/preferencesFixtures'
import { pseudoCatalogs } from '@/test/pseudoCatalogs'
import type { Locale } from '@/types'
import { LiveAnnouncerProvider, useAnnounce } from './LiveAnnouncerProvider'
import { LocaleProvider } from './LocaleProvider'

/** Anuncios con descriptores (tarea 22.8, design 20.3). */
describe('LiveAnnouncerProvider con descriptores', () => {
  function setup() {
    const prefs = createTestPreferences()
    const api: { announce?: ReturnType<typeof useAnnounce>; setLocale?: (l: Locale) => void; identities: unknown[] } = { identities: [] }
    function Probe() {
      const announce = useAnnounce()
      const { setLocale } = useLocale()
      api.identities.push(announce)
      useEffect(() => {
        api.announce = announce
        api.setLocale = setLocale
      }, [announce, setLocale])
      return null
    }
    render(
      <LocaleProvider initialLocale="es" store={prefs.store} catalogs={pseudoCatalogs()}>
        <LiveAnnouncerProvider>
          <Probe />
        </LiveAnnouncerProvider>
      </LocaleProvider>,
    )
    return api
  }
  const region = (role: 'status' | 'alert') => screen.getByTestId('live-announcer').querySelector(`[role="${role}"]`)?.textContent ?? ''

  it('resuelve el descriptor en el idioma activo al enviarlo', () => {
    const api = setup()
    act(() => api.announce?.({ key: 'workflow.simulation.completedAnnouncement' }))
    expect(region('status')).toBe('Simulación completada.')
    act(() => api.setLocale?.('en'))
    // El anuncio ya enviado no se reenvía ni se traduce de nuevo.
    expect(region('status')).toBe('Simulación completada.')
    act(() => api.announce?.({ key: 'workflow.simulation.failedAnnouncement', params: { message: { key: 'errors.service.NETWORK' } } }, 'assertive'))
    expect(region('alert')).toContain('[en]')
    expect(region('alert')).toContain('[en] No se pudo completar')
  })

  it('acepta texto ya resuelto y mantiene una identidad estable al cambiar de idioma', () => {
    const api = setup()
    act(() => api.announce?.('Hola'))
    expect(region('status')).toBe('Hola')
    act(() => api.setLocale?.('pt-BR'))
    expect(new Set(api.identities).size).toBe(1)
  })
})
