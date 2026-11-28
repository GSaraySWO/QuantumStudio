/**
 * Formateo según el idioma (design 21). Fábrica pura con caché por idioma: ningún formateador queda ligado
 * a un idioma a nivel de módulo. Los únicos consumidores son `useFormatters()`, el traductor y el generador HTML.
 */
import type { Locale } from '@/types/i18n'
import { LOCALE_INFO } from './locales'
import type { PlaceholderFormatters } from './translator'

/**
 * Agrupación de miles para números de cuatro dígitos (A18, decisión pendiente).
 * `always` muestra el separador desde 1000 en todos los idiomas. `locale-default` usa el comportamiento de `Intl`
 * (en `es` omite el separador en cuatro dígitos). El valor actual es provisional y no es una decisión de producto.
 */
export type FourDigitGrouping = 'always' | 'locale-default'
export const FOUR_DIGIT_GROUPING: FourDigitGrouping = 'always'

export interface DateOptions {
  timeZone?: string
}

export interface Formatters extends PlaceholderFormatters {
  readonly locale: Locale
  readonly intlTag: string
  dateTime(iso: string, options?: DateOptions): string
  date(iso: string, options?: DateOptions): string
  number(value: number, options?: { minFraction?: number; maxFraction?: number }): string
  /** `points` en puntos porcentuales: 12.5 significa 12,5 %. */
  percent(points: number, options?: { fractionDigits: number }): string
  /** Entero seguro no negativo (cantidades y conteos). */
  integer(value: number): string
  /** Centavos enteros con dos decimales, sin código de moneda. */
  money(cents: number): string
  /** Centavos enteros con dos decimales y `USD` tras un espacio de no separación. */
  moneyWithCode(cents: number): string
  duration(ms: number): string
  list(items: readonly string[]): string
  pluralCategory(count: number): Intl.LDMLPluralRule
  collator(): Intl.Collator
}

const NBSP = '\u00A0'

/** La biblioteca ES2022 de TypeScript no tipa useGrouping "always" (Intl.NumberFormat v3); se convierte una sola vez aquí. */
const USE_GROUPING_ALWAYS = 'always' as unknown as Intl.NumberFormatOptions['useGrouping']

/** Comprueba una vez si el motor admite `useGrouping: "always"`. */
let alwaysSupported: boolean | undefined
function supportsAlwaysGrouping(): boolean {
  if (alwaysSupported === undefined) {
    try {
      alwaysSupported = new Intl.NumberFormat('es-CL', { useGrouping: USE_GROUPING_ALWAYS }).format(1000) !== '1000'
    } catch {
      alwaysSupported = false
    }
  }
  return alwaysSupported
}

export interface FormatterConfig {
  grouping?: FourDigitGrouping
  /** Solo pruebas: fuerza el respaldo con formatToParts aunque el motor admita useGrouping "always". */
  disableNativeGrouping?: boolean
}

function build(locale: Locale, grouping: FourDigitGrouping, disableNative: boolean): Formatters {
  const intlTag = LOCALE_INFO[locale].intlTag
  const cache = new Map<string, Intl.NumberFormat>()
  const forceGrouping = grouping === 'always'
  const nativeAlways = forceGrouping && !disableNative && supportsAlwaysGrouping()

  function numberFormat(key: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
    let format = cache.get(key)
    if (!format) {
      const grouped: Intl.NumberFormatOptions = nativeAlways ? { ...options, useGrouping: USE_GROUPING_ALWAYS } : options
      format = new Intl.NumberFormat(intlTag, grouped)
      cache.set(key, format)
    }
    return format
  }

  /** Separador de miles del idioma, tomado de una muestra de siete dígitos. */
  let groupSeparator: string | undefined
  function separator(): string {
    if (groupSeparator === undefined) {
      const parts = new Intl.NumberFormat(intlTag).formatToParts(1234567)
      groupSeparator = parts.find((part) => part.type === 'group')?.value ?? ','
    }
    return groupSeparator
  }

  /** Respaldo para motores sin `useGrouping: "always"`: inserta el separador en la parte entera. */
  function applyGrouping(format: Intl.NumberFormat, value: number): string {
    if (!forceGrouping || nativeAlways) return format.format(value)
    return format
      .formatToParts(value)
      .map((part) => (part.type === 'integer' && part.value.length > 3 ? part.value.replace(/\B(?=(\d{3})+(?!\d))/g, separator()) : part.value))
      .join('')
  }

  function assertFinite(value: number, what: string): void {
    if (typeof value !== 'number' || !Number.isFinite(value)) throw new RangeError(`${what} espera un número finito, recibió: ${String(value)}`)
  }

  function assertCents(cents: number): void {
    if (!Number.isSafeInteger(cents) || cents < 0) {
      throw new RangeError(`Se esperaban centavos enteros no negativos, se recibió: ${String(cents)}`)
    }
  }

  function toDate(iso: string): Date {
    const date = typeof iso === 'string' ? new Date(iso) : new Date(Number.NaN)
    if (Number.isNaN(date.getTime())) throw new RangeError(`Fecha inválida: ${String(iso)}`)
    return date
  }

  const dateCache = new Map<string, Intl.DateTimeFormat>()
  function dateFormat(kind: 'date' | 'dateTime', timeZone: string | undefined): Intl.DateTimeFormat {
    const key = `${kind}:${timeZone ?? ''}`
    let format = dateCache.get(key)
    if (!format) {
      // `dateStyle`/`timeStyle` no se combinan con `timeZoneName`: se usan campos explícitos (design 21.3).
      const base: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }
      const options: Intl.DateTimeFormatOptions =
        kind === 'date'
          ? base
          : { ...base, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', timeZoneName: 'short' }
      format = new Intl.DateTimeFormat(intlTag, timeZone === undefined ? options : { ...options, timeZone })
      dateCache.set(key, format)
    }
    return format
  }

  let plural: Intl.PluralRules | undefined
  let collator: Intl.Collator | undefined
  let listFormat: Intl.ListFormat | undefined

  function unit(value: number, name: 'millisecond' | 'second' | 'minute' | 'hour'): string {
    return numberFormat(`unit:${name}`, { style: 'unit', unit: name, unitDisplay: 'short', maximumFractionDigits: 0 }).format(value)
  }

  const formatters: Formatters = {
    locale,
    intlTag,
    dateTime: (iso, options) => dateFormat('dateTime', options?.timeZone).format(toDate(iso)),
    date: (iso, options) => dateFormat('date', options?.timeZone).format(toDate(iso)),
    number(value, options) {
      assertFinite(value, 'number')
      const min = options?.minFraction ?? 0
      const max = Math.max(min, options?.maxFraction ?? 2)
      return applyGrouping(numberFormat(`n:${min}:${max}`, { minimumFractionDigits: min, maximumFractionDigits: max }), value)
    },
    integer(value) {
      if (!Number.isSafeInteger(value) || value < 0) throw new RangeError(`integer espera un entero seguro no negativo, recibió: ${String(value)}`)
      return applyGrouping(numberFormat('int', { maximumFractionDigits: 0 }), value)
    },
    percent(points, options) {
      assertFinite(points, 'percent')
      const digits = options?.fractionDigits ?? 0
      return applyGrouping(
        numberFormat(`p:${digits}`, { style: 'percent', minimumFractionDigits: digits, maximumFractionDigits: digits }),
        points / 100,
      )
    },
    money(cents) {
      assertCents(cents)
      // Parte entera y centavos por separado: el valor mostrado es la representación exacta del entero.
      const whole = (cents - (cents % 100)) / 100
      const fraction = cents % 100
      const format = numberFormat('money', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      const parts = format.formatToParts(0.5)
      const decimal = parts.find((part) => part.type === 'decimal')?.value ?? '.'
      const integerText = applyGrouping(numberFormat('int', { maximumFractionDigits: 0 }), whole)
      return `${integerText}${decimal}${String(fraction).padStart(2, '0')}`
    },
    moneyWithCode(cents) {
      return `${formatters.money(cents)}${NBSP}USD`
    },
    duration(ms) {
      if (typeof ms !== 'number' || !Number.isFinite(ms) || ms < 0) throw new RangeError(`duration espera milisegundos no negativos, recibió: ${String(ms)}`)
      if (ms < 1000) return unit(Math.round(ms), 'millisecond')
      const totalSeconds = Math.round(ms / 1000)
      const hours = Math.floor(totalSeconds / 3600)
      const minutes = Math.floor((totalSeconds % 3600) / 60)
      const seconds = totalSeconds % 60
      if (hours === 0 && minutes === 0) return unit(seconds, 'second')
      const parts: string[] = []
      if (hours > 0) parts.push(unit(hours, 'hour'))
      if (minutes > 0) parts.push(unit(minutes, 'minute'))
      if (seconds > 0) parts.push(unit(seconds, 'second'))
      return parts.join(' ')
    },
    list(items) {
      listFormat ??= new Intl.ListFormat(intlTag, { type: 'conjunction' })
      return listFormat.format(items)
    },
    pluralCategory(count) {
      plural ??= new Intl.PluralRules(intlTag)
      return plural.select(count)
    },
    collator() {
      collator ??= new Intl.Collator(intlTag, { numeric: true })
      return collator
    },
  }
  return Object.freeze(formatters)
}

const instances = new Map<string, Formatters>()

/** Formateadores del idioma indicado. Se crean una vez por idioma y configuración. */
export function createFormatters(locale: Locale, config: FormatterConfig = {}): Formatters {
  const grouping = config.grouping ?? FOUR_DIGIT_GROUPING
  const disableNative = config.disableNativeGrouping === true
  const key = `${locale}:${grouping}:${String(disableNative)}`
  let instance = instances.get(key)
  if (!instance) {
    instance = build(locale, grouping, disableNative)
    instances.set(key, instance)
  }
  return instance
}
