import fc from 'fast-check'
import { act, render, screen } from '@testing-library/react'
import { useEffect } from 'react'
import { LocaleProvider } from '@/app/providers/LocaleProvider'
import { useFormatters } from '@/hooks/useFormatters'
import { useLocale } from '@/hooks/useLocale'
import { createTestPreferences } from '@/test/preferencesFixtures'
import { createFormatters } from '@/i18n/formatters'
import { createTranslator, type Catalogs } from '@/i18n/translator'

const norm = (text: string) => text.replace(/[\u00A0\u202F]/g, ' ')

const catalogs: Catalogs = {
  es: { k: 'n={n:number} p={p:percent} c={c:usd} ms={ms:duration} l={items:list} d={d:date}', errors: { generic: 'G' } },
  en: { k: 'n={n:number} p={p:percent} c={c:usd} ms={ms:duration} l={items:list} d={d:date}', errors: { generic: 'G' } },
  'pt-BR': { k: 'n={n:number} p={p:percent} c={c:usd} ms={ms:duration} l={items:list} d={d:date}', errors: { generic: 'G' } },
}
const params = { n: 1234.5, p: 12, c: 123456, ms: 65_000, items: ['A', 'B'], d: '2026-01-15T12:00:00Z' }

describe('marcadores con formato por idioma (tarea 23.2)', () => {
  it.each([
    ['es', 'n=1.234,5 p=12% c=1.234,56 USD ms=1 min 5 s l=A y B d=15 de enero de 2026'],
    ['en', 'n=1,234.5 p=12% c=1,234.56 USD ms=1 min 5 sec l=A and B d=January 15, 2026'],
    ['pt-BR', 'n=1.234,5 p=12% c=1.234,56 USD ms=1 min 5 s l=A e B d=15 de janeiro de 2026'],
  ] as const)('%s', (locale, expected) => {
    const t = createTranslator(catalogs, locale, { formatters: createFormatters(locale) }) as unknown as (k: string, p: object) => string
    expect(norm(t('k', params))).toBe(expected)
  })

  it('el respaldo de agrupación produce el mismo resultado que el nativo', () => {
    for (const locale of ['es', 'en', 'pt-BR'] as const) {
      const native = createFormatters(locale)
      const fallback = createFormatters(locale, { disableNativeGrouping: true })
      for (const value of [0, 999, 1000, 1234.56, 1234567.89]) expect(fallback.number(value)).toBe(native.number(value))
      for (const cents of [0, 99, 123456, 100000000]) expect(fallback.money(cents)).toBe(native.money(cents))
    }
  })
})

describe('useFormatters (tarea 23.2)', () => {
  it('cambia el texto en el mismo commit que el idioma y mantiene la identidad entre renders', () => {
    const prefs = createTestPreferences()
    const seen: unknown[] = []
    const holder: { setLocale?: (l: 'es' | 'en' | 'pt-BR') => void } = {}
    function Probe() {
      const f = useFormatters()
      const { setLocale } = useLocale()
      seen.push(f)
      useEffect(() => {
        holder.setLocale = setLocale
      }, [setLocale])
      return <span data-testid="v">{f.moneyWithCode(123456)}</span>
    }
    const { rerender } = render(
      <LocaleProvider initialLocale="es" store={prefs.store}>
        <Probe />
      </LocaleProvider>,
    )
    expect(norm(screen.getByTestId('v').textContent ?? '')).toBe('1.234,56 USD')
    rerender(
      <LocaleProvider initialLocale="es" store={prefs.store}>
        <Probe />
      </LocaleProvider>,
    )
    expect(seen[0]).toBe(seen[1])
    act(() => holder.setLocale?.('en'))
    expect(norm(screen.getByTestId('v').textContent ?? '')).toBe('1,234.56 USD')
  })

  it('propiedad: el total mostrado es la suma de las filas mostradas y la diferencia la de los totales, en cada idioma', () => {
    const parse = (text: string, locale: 'es' | 'en' | 'pt-BR') => {
      const digits = locale === 'en' ? text.replace(/,/g, '') : text.replace(/\./g, '').replace(',', '.')
      return Math.round(Number(digits) * 100)
    }
    fc.assert(
      fc.property(fc.array(fc.integer({ min: 0, max: 50_000_000 }), { minLength: 1, maxLength: 9 }), fc.array(fc.integer({ min: 0, max: 50_000_000 }), { minLength: 1, maxLength: 9 }), (a, b) => {
        for (const locale of ['es', 'en', 'pt-BR'] as const) {
          const f = createFormatters(locale)
          const totalA = a.reduce((s, x) => s + x, 0)
          const totalB = b.reduce((s, x) => s + x, 0)
          const shownRows = a.map((x) => parse(f.money(x), locale))
          expect(shownRows.reduce((s, x) => s + x, 0)).toBe(parse(f.money(totalA), locale))
          expect(parse(f.money(Math.abs(totalA - totalB)), locale)).toBe(Math.abs(parse(f.money(totalA), locale) - parse(f.money(totalB), locale)))
        }
      }),
      { numRuns: 60 },
    )
  })
})
