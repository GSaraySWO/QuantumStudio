import { act, render, renderHook, screen } from '@testing-library/react'
import { useEffect, useState, type ReactNode } from 'react'
import { LocaleProvider } from '@/app/providers/LocaleProvider'
import { useLocale } from '@/hooks/useLocale'
import { useT } from '@/hooks/useT'
import { catalogs } from '@/i18n/catalogs'
import type { Catalogs } from '@/i18n/translator'
import { createTestPreferences } from '@/test/preferencesFixtures'
import { tFor } from '@/test/localeFixtures'
import { renderWithProviders } from '@/test/renderWithProviders'

function Label() {
  const t = useT()
  return <span>{t('common.actions.retry')}</span>
}

describe('useT (tarea 21.6)', () => {
  it('falla con un mensaje claro fuera del proveedor', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useT())).toThrow(/LocaleProvider/)
    spy.mockRestore()
  })

  it('un cambio de idioma vuelve a renderizar al consumidor en el idioma nuevo', () => {
    const prefs = createTestPreferences()
    const bilingual: Catalogs = {
      ...(catalogs as unknown as Catalogs),
      en: { ...catalogs.en, common: { ...catalogs.en.common, actions: { retry: 'Retry' } } },
    }
    const holder: { setLocale?: ReturnType<typeof useLocale>['setLocale'] } = {}
    function Capture() {
      const { setLocale } = useLocale()
      useEffect(() => {
        holder.setLocale = setLocale
      }, [setLocale])
      return null
    }
    render(
      <LocaleProvider initialLocale="es" store={prefs.store} catalogs={bilingual}>
        <Capture />
        <Label />
      </LocaleProvider>,
    )
    expect(screen.getByText('Reintentar')).toBeInTheDocument()
    act(() => holder.setLocale?.('en'))
    expect(screen.getByText('Retry')).toBeInTheDocument()
  })

  it('t es estable ante renders no relacionados y no remonta consumidores', () => {
    const seen: unknown[] = []
    let mounts = 0
    function Consumer() {
      const t = useT()
      seen.push(t)
      useEffect(() => {
        mounts += 1
      }, [])
      return null
    }
    function Parent() {
      const [n, setN] = useState(0)
      return (
        <>
          <button onClick={() => setN(n + 1)}>{n}</button>
          <Consumer />
        </>
      )
    }
    renderWithProviders(<Parent />)
    act(() => screen.getByRole('button').click())
    act(() => screen.getByRole('button').click())
    expect(new Set(seen).size).toBe(1)
    expect(mounts).toBe(1)
  })

  it('una clave faltante en un catálogo de prueba lanza por onMissing', () => {
    const prefs = createTestPreferences({ locale: 'en' })
    const broken: Catalogs = {
      ...(catalogs as unknown as Catalogs),
      en: { ...catalogs.en, common: { ...catalogs.en.common, actions: { retry: '' } } },
    }
    const wrapper = ({ children }: { children: ReactNode }) => (
      <LocaleProvider initialLocale="en" store={prefs.store} catalogs={broken}>
        {children}
      </LocaleProvider>
    )
    const { result } = renderHook(() => useT(), { wrapper })
    expect(() => result.current('common.actions.retry')).toThrow(/Falta la traducción/)
  })

  it('tFor devuelve un traductor por idioma', () => {
    expect(tFor('es')('common.actions.retry')).toBe('Reintentar')
    expect(tFor('es').locale).toBe('es')
  })
})
