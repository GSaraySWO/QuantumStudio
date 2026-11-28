import { createFormatters, FOUR_DIGIT_GROUPING, type FourDigitGrouping } from '../formatters'
import type { Locale } from '@/types/i18n'

/** Normaliza espacios de no separación y estrechos para comparar textos (design 14.8). */
const norm = (text: string) => text.replace(/[\u00A0\u202F]/g, ' ')

const ISO = '2026-11-27T17:05:09.000Z'

describe('createFormatters (design 21)', () => {
  it.each<[Locale, RegExp]>([
    ['es', /^27 de noviembre de 2026(,| a las) 14:05:09 (GMT-3|CLST)$/],
    ['en', /^November 27, 2026(,| at) 14:05:09 (GMT-3|CLST)$/],
    ['pt-BR', /^27 de novembro de 2026(,| às) 14:05:09 (GMT-3|CLST)$/],
  ])('fecha y hora en %s con mes escrito y zona horaria', (locale, expected) => {
    expect(norm(createFormatters(locale).dateTime(ISO, { timeZone: 'America/Santiago' }))).toMatch(expected)
  })

  it.each<[Locale, string]>([
    ['es', '27 de noviembre de 2026'],
    ['en', 'November 27, 2026'],
    ['pt-BR', '27 de novembro de 2026'],
  ])('fecha sin hora en %s', (locale, expected) => {
    expect(createFormatters(locale).date(ISO, { timeZone: 'UTC' })).toBe(expected)
  })

  it('la fecha nunca es solo numérica', () => {
    for (const locale of ['es', 'en', 'pt-BR'] as const) {
      expect(createFormatters(locale).dateTime(ISO, { timeZone: 'UTC' })).toMatch(/[A-Za-z]{3,}/)
    }
  })

  const numbers: Array<[Locale, number, string]> = [
    ['es', 0, '0'],
    ['es', 999, '999'],
    ['es', 1234.56, '1.234,56'],
    ['es', 1234567.89, '1.234.567,89'],
    ['en', 0, '0'],
    ['en', 999, '999'],
    ['en', 1234.56, '1,234.56'],
    ['en', 1234567.89, '1,234,567.89'],
    ['pt-BR', 0, '0'],
    ['pt-BR', 999, '999'],
    ['pt-BR', 1234.56, '1.234,56'],
    ['pt-BR', 1234567.89, '1.234.567,89'],
  ]
  it.each(numbers)('número en %s: %d', (locale, value, expected) => {
    expect(createFormatters(locale).number(value)).toBe(expected)
  })

  const money: Array<[Locale, number, string]> = [
    ['es', 0, '0,00'],
    ['es', 5, '0,05'],
    ['es', 99, '0,99'],
    ['es', 100, '1,00'],
    ['es', 123456, '1.234,56'],
    ['es', 100000000, '1.000.000,00'],
    ['en', 0, '0.00'],
    ['en', 5, '0.05'],
    ['en', 123456, '1,234.56'],
    ['en', 100000000, '1,000,000.00'],
    ['pt-BR', 99, '0,99'],
    ['pt-BR', 123456, '1.234,56'],
    ['pt-BR', 100000000, '1.000.000,00'],
  ]
  it.each(money)('importe en %s: %d centavos', (locale, cents, expected) => {
    const f = createFormatters(locale)
    expect(f.money(cents)).toBe(expected)
    expect(f.moneyWithCode(cents)).toBe(`${expected}\u00A0USD`)
  })

  it.each<[Locale, string, string]>([
    ['es', '12,3%', '0%'],
    ['en', '12.3%', '0%'],
    ['pt-BR', '12,3%', '0%'],
  ])('porcentaje en %s con decimales fijos', (locale, oneDigit, zero) => {
    const f = createFormatters(locale)
    expect(norm(f.percent(12.34, { fractionDigits: 1 }))).toBe(oneDigit)
    expect(norm(f.percent(0))).toBe(zero)
  })

  it.each<[Locale, string[]]>([
    ['es', ['850 ms', '1 s', '30 s', '1 min 5 s', '1 h']],
    ['en', ['850 ms', '1 sec', '30 sec', '1 min 5 sec', '1 hr']],
    ['pt-BR', ['850 ms', '1 s', '30 s', '1 min 5 s', '1 h']],
  ])('duraciones en %s', (locale, expected) => {
    const f = createFormatters(locale)
    expect([850, 1000, 30_000, 65_000, 3_600_000].map((ms) => norm(f.duration(ms)))).toEqual(expected)
  })

  it.each<[Locale, string]>([
    ['es', 'A, B y C'],
    ['en', 'A, B, and C'],
    ['pt-BR', 'A, B e C'],
  ])('listas en %s', (locale, expected) => {
    expect(createFormatters(locale).list(['A', 'B', 'C'])).toBe(expected)
  })

  it('categorías de plural por idioma', () => {
    expect(createFormatters('es').pluralCategory(1)).toBe('one')
    expect(createFormatters('es').pluralCategory(0)).toBe('other')
    expect(createFormatters('en').pluralCategory(0)).toBe('other')
    expect(createFormatters('pt-BR').pluralCategory(0)).toBe('one')
    expect(createFormatters('pt-BR').pluralCategory(2)).toBe('other')
  })

  it('ordena según las reglas del idioma', () => {
    const words = ['ñandú', 'nube', 'zorro', 'Árbol', 'abeja', 'ação', 'acabar']
    expect([...words].sort(createFormatters('es').collator().compare)).toEqual(['abeja', 'acabar', 'ação', 'Árbol', 'nube', 'ñandú', 'zorro'])
    expect(createFormatters('es').collator().compare('item 2', 'item 10')).toBeLessThan(0)
  })

  it('no captura un idioma: alternar es y en da resultados estables', () => {
    for (let i = 0; i < 3; i += 1) {
      expect(createFormatters('es').number(1234.5)).toBe('1.234,5')
      expect(createFormatters('en').number(1234.5)).toBe('1,234.5')
    }
    expect(createFormatters('es')).toBe(createFormatters('es'))
  })

  it('entradas inválidas lanzan RangeError', () => {
    const f = createFormatters('es')
    expect(() => f.dateTime('no es fecha')).toThrow(RangeError)
    expect(() => f.date('')).toThrow(RangeError)
    expect(() => f.money(-1)).toThrow(RangeError)
    expect(() => f.money(1.5)).toThrow(RangeError)
    expect(() => f.duration(-1)).toThrow(RangeError)
    expect(() => f.duration(Number.NaN)).toThrow(RangeError)
    expect(() => f.number(Number.POSITIVE_INFINITY)).toThrow(RangeError)
    expect(() => f.percent(Number.NaN)).toThrow(RangeError)
    expect(() => f.integer(1.2)).toThrow(RangeError)
  })
})

/**
 * Tabla de A18 (decisión pendiente). Es la única prueba que depende de `FOUR_DIGIT_GROUPING`:
 * cambiar la decisión cambia una constante y esta tabla.
 */
const A18_TABLE: Record<FourDigitGrouping, Record<Locale, { integer: string; money: string }>> = {
  always: {
    es: { integer: '1.000', money: '1.234,56' },
    en: { integer: '1,000', money: '1,234.56' },
    'pt-BR': { integer: '1.000', money: '1.234,56' },
  },
  // Comportamiento por defecto de Intl para la etiqueta de cada idioma (depende de los datos CLDR del motor).
  'locale-default': {
    es: { integer: new Intl.NumberFormat('es-CL').format(1000), money: new Intl.NumberFormat('es-CL', { minimumFractionDigits: 2 }).format(1234.56) },
    en: { integer: '1,000', money: '1,234.56' },
    'pt-BR': { integer: new Intl.NumberFormat('pt-BR').format(1000), money: new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2 }).format(1234.56) },
  },
}

describe('A18: agrupación de números de cuatro dígitos (pendiente)', () => {
  it.each<Locale>(['es', 'en', 'pt-BR'])('valor provisional en %s', (locale) => {
    const f = createFormatters(locale)
    const expected = A18_TABLE[FOUR_DIGIT_GROUPING][locale]
    expect(f.integer(1000)).toBe(expected.integer)
    expect(f.money(123456)).toBe(expected.money)
  })
  it.each<FourDigitGrouping>(['always', 'locale-default'])('la configuración %s produce su fila de la tabla', (grouping) => {
    for (const locale of ['es', 'en', 'pt-BR'] as const) {
      const f = createFormatters(locale, { grouping })
      expect(f.integer(1000)).toBe(A18_TABLE[grouping][locale].integer)
      expect(f.money(123456)).toBe(A18_TABLE[grouping][locale].money)
      // Cinco dígitos o más siempre llevan separador.
      expect(f.integer(12345)).not.toBe('12345')
    }
  })
})
