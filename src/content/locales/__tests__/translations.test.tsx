/**
 * Traducciones en y pt-BR (tareas 25.1 a 25.4): plurales según CLDR, avisos de región en cada idioma y nombres
 * técnicos sin traducir.
 */
import { render, screen } from '@testing-library/react'
import { LocaleProvider } from '@/app/providers/LocaleProvider'
import { RegionNotice } from '@/features/newapp/cost/RegionNotice'
import { createTestPreferences } from '@/test/preferencesFixtures'
import { tFor } from '@/test/localeFixtures'
import type { Locale } from '@/types/i18n'

const COUNTS = [0, 1, 2, 5, 21, 1_000_000]

describe('plurales por idioma (Req 24.21, design 19.5)', () => {
  it.each<[Locale, string[]]>([
    ['es', ['0 años', '1 año', '2 años', '5 años', '21 años', '1.000.000 años']],
    ['en', ['0 years', '1 year', '2 years', '5 years', '21 years', '1000000 years']],
    ['pt-BR', ['0 ano', '1 ano', '2 anos', '5 anos', '21 anos', '1000000 anos']],
  ])('%s: antigüedad en años', (locale, expected) => {
    const t = tFor(locale)
    expect(COUNTS.map((count) => t('modernization.catalog.ageYears', { count }))).toEqual(expected.map((text) => text.replace('1.000.000', '1000000')))
  })

  it('pt-BR usa la forma "one" para 0 y 1 en el contador del catálogo', () => {
    const t = tFor('pt-BR')
    expect(t('modernization.catalog.count', { visible: 0, count: 0 })).toBe('0 de 0 aplicação')
    expect(t('modernization.catalog.count', { visible: 1, count: 1 })).toBe('1 de 1 aplicação')
    expect(t('modernization.catalog.count', { visible: 2, count: 15 })).toBe('2 de 15 aplicações')
    expect(tFor('en')('modernization.catalog.count', { visible: 0, count: 0 })).toBe('0 of 0 applications')
  })
})

describe('avisos de región en cada idioma (Req 12.8 a 12.10, A17 provisional)', () => {
  it.each<Locale>(['en', 'pt-BR'])('%s muestra ambos avisos y ninguna región se presenta como región de Chile', (locale) => {
    const prefs = createTestPreferences({ locale })
    const { container } = render(
      <LocaleProvider initialLocale={locale} store={prefs.store}>
        <RegionNotice />
      </LocaleProvider>,
    )
    const t = tFor(locale)
    expect(screen.getByText(t('cost.notice.noChileRegion', { region: 'São Paulo (sa-east-1)' }))).toBeVisible()
    expect(screen.getByText(t('cost.notice.illustrative'))).toBeVisible()
    const text = container.textContent ?? ''
    expect(text).toContain('São Paulo (sa-east-1)')
    expect(text).not.toMatch(/Chile \(sa-east-1\)|sa-east-1\)? (is|é) (a|uma) (Region|região) (in|no) Chile/i)
    const label = t('cost.regionWithSuffix', { name: 'São Paulo (sa-east-1)', suffix: { key: 'cost.regionalAlternative' } })
    expect(label.startsWith('São Paulo (sa-east-1) — ')).toBe(true)
  })

  it('los nombres técnicos no se traducen', () => {
    for (const locale of ['en', 'pt-BR'] as const) {
      const t = tFor(locale)
      expect(t('common.brand.studio')).toBe('Quantum Studio')
      expect(t('scenarios.modernization.title')).toBe('Quantum App Modernization')
      expect(t('architecture.rationale.relational', { name: 'X' })).toContain('Amazon RDS')
      expect(t('cost.notice.illustrative')).toContain('USD')
    }
  })
})
