/**
 * Pruebas trasladadas desde `utils/formatters.test.ts` (tarea 23.3, Req 29.7): las mismas aserciones sobre el
 * formateo en español, ahora con `createFormatters('es')`. Cambios de contrato registrados:
 * - El porcentaje usa el formato `Intl` de `es-CL` (Req 26.5): `12,3%` en lugar de `12,3 %`.
 * - `moneyWithCode` separa `USD` con un espacio de no separación (design 21.3).
 */
import { createFormatters } from '../formatters'

const f = createFormatters('es')
const norm = (text: string) => text.replace(/[\u00A0\u202F]/g, ' ')

describe('money (antes formatUsd)', () => {
  it.each([
    [0, '0,00'],
    [1, '0,01'],
    [99, '0,99'],
    [100, '1,00'],
    [123456, '1.234,56'],
    [99999900, '999.999,00'],
    [123456789, '1.234.567,89'],
  ])('formatea %i centavos como %s', (cents, expected) => {
    expect(f.money(cents)).toBe(expected)
  })
  it('rechaza negativos, no enteros y no finitos', () => {
    expect(() => f.money(-1)).toThrow(RangeError)
    expect(() => f.money(1.5)).toThrow(RangeError)
    expect(() => f.money(Number.NaN)).toThrow(RangeError)
    expect(() => f.money(Number.POSITIVE_INFINITY)).toThrow(RangeError)
  })
  it('rechaza enteros fuera del rango seguro de JavaScript', () => {
    expect(f.money(Number.MAX_SAFE_INTEGER)).toBe('90.071.992.547.409,91')
    expect(() => f.money(Number.MAX_SAFE_INTEGER + 1)).toThrow(RangeError)
    expect(() => f.money(2 ** 60)).toThrow(RangeError)
    expect(() => f.money(Number.MAX_VALUE)).toThrow(RangeError)
    expect(() => f.moneyWithCode(Number.MAX_SAFE_INTEGER + 1)).toThrow(RangeError)
  })
  it('expone el código USD', () => {
    expect(norm(f.moneyWithCode(123456))).toBe('1.234,56 USD')
  })
})

describe('integer (antes formatInteger, tarea 8.4)', () => {
  it('agrupa miles con punto y rechaza valores inválidos', () => {
    expect(f.integer(0)).toBe('0')
    expect(f.integer(999)).toBe('999')
    expect(f.integer(1000)).toBe('1.000')
    expect(f.integer(1_500_000)).toBe('1.500.000')
    expect(() => f.integer(-1)).toThrow(RangeError)
    expect(() => f.integer(1.5)).toThrow(RangeError)
  })
})

describe('percent (antes formatPercent)', () => {
  it('usa un decimal y coma decimal', () => {
    expect(norm(f.percent(0, { fractionDigits: 1 }))).toBe('0,0%')
    expect(norm(f.percent(12.34, { fractionDigits: 1 }))).toBe('12,3%')
    expect(norm(f.percent(100, { fractionDigits: 1 }))).toBe('100,0%')
  })
  it('rechaza valores no finitos', () => {
    expect(() => f.percent(Number.NaN)).toThrow(RangeError)
  })
})

describe('dateTime (antes formatDateTime)', () => {
  const iso = '2026-11-27T17:05:09Z'
  it('muestra el mes en texto y el nombre de la zona horaria', () => {
    const text = norm(f.dateTime(iso, { timeZone: 'America/Santiago' }))
    expect(text).toMatch(/27 de noviembre de 2026/)
    // El nombre abreviado depende de los datos ICU (CLST o GMT-3), pero siempre sigue a la hora.
    expect(text).toMatch(/14:05:09 (CLST|GMT-3)$/)
    expect(norm(f.dateTime(iso, { timeZone: 'UTC' }))).toMatch(/17:05:09 UTC$/)
  })
  it('incluye una zona horaria también en la zona local', () => {
    expect(f.dateTime(iso)).toMatch(/(GMT|UTC|[A-Z]{2,5})/)
  })
  it('rechaza fechas inválidas', () => {
    expect(() => f.dateTime('no-es-fecha')).toThrow(RangeError)
  })
})

describe('duration (antes formatDuration)', () => {
  it.each([
    [0, '0 ms'],
    [850, '850 ms'],
    [1000, '1 s'],
    [30000, '30 s'],
    [60000, '1 min'],
    [65000, '1 min 5 s'],
  ])('formatea %i ms como %s', (ms, expected) => {
    expect(norm(f.duration(ms))).toBe(expected)
  })
  it('rechaza negativos y no finitos', () => {
    expect(() => f.duration(-1)).toThrow(RangeError)
    expect(() => f.duration(Number.NaN)).toThrow(RangeError)
  })
})
