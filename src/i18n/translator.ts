/**
 * Traductor puro (design 19.4 a 19.6, 20.2): interpolación, plurales y respaldo. Sin React.
 * El texto de la persona usuaria se inserta una sola vez, como texto plano, y nunca se vuelve a analizar.
 */
import type { DisplayText, Locale, MessageDescriptor, MessageParam, MessageParams, MessageRef } from '@/types/i18n'
import { errorKeyFor, GENERIC_ERROR_KEY, type CodedError } from './errors'
import type { MessageKey } from './keys'
import { LOCALE_INFO, FALLBACK_LOCALE } from './locales'
import type { MessageTree, PluralMessage } from './messages'
import type { ParamsArgs } from './params'
import { parseMessage, type Token } from './placeholders'

/** Subconjunto de `Formatters` que usa el traductor (design 21.2). Lo implementa `createFormatters`. */
export interface PlaceholderFormatters {
  number(value: number): string
  percent(value: number): string
  date(iso: string): string
  dateTime(iso: string): string
  moneyWithCode(cents: number): string
  duration(ms: number): string
  list(items: readonly string[]): string
}

export type Catalogs = Readonly<Record<Locale, MessageTree>>

export interface TranslatorOptions {
  /** Se llama cuando falta una clave, un texto vacío o un parámetro. Nunca recibe texto de la persona usuaria. */
  onMissing?: (key: string, locale: Locale) => void
  /** Formateadores del idioma activo. Por defecto, una conversión simple a texto. */
  formatters?: PlaceholderFormatters
}

export interface TFunction {
  <K extends MessageKey>(key: K, ...args: ParamsArgs<K>): string
  readonly locale: Locale
  /** Resuelve un descriptor creado con `msg`. */
  message(descriptor: MessageDescriptor): string
  /** Resuelve un error de servicio o un problema de validación. Un código desconocido usa `errors.generic`. */
  error(error: CodedError): string
  /** Texto visible: un literal se devuelve tal cual y una referencia se traduce en el idioma activo. */
  text(value: DisplayText): string
}

type Leaf = string | PluralMessage

const SIMPLE_FORMATTERS: PlaceholderFormatters = {
  number: (v) => String(v),
  percent: (v) => `${v}%`,
  date: (v) => v,
  dateTime: (v) => v,
  moneyWithCode: (v) => `${(v / 100).toFixed(2)} USD`,
  duration: (v) => `${v} ms`,
  list: (v) => v.join(', '),
}

function isPlural(value: unknown): value is PluralMessage {
  // Una hoja plural tiene one y other; un espacio de nombres puede tener una clave llamada other (por ejemplo, un dominio).
  return typeof value === 'object' && value !== null && typeof (value as PluralMessage).other === 'string' && typeof (value as PluralMessage).one === 'string'
}

function isRef(value: unknown): value is MessageRef {
  return typeof value === 'object' && value !== null && !Array.isArray(value) && typeof (value as MessageRef).key === 'string'
}

const flattenCache = new WeakMap<MessageTree, Map<string, Leaf>>()

function flatten(tree: MessageTree): Map<string, Leaf> {
  const cached = flattenCache.get(tree)
  if (cached) return cached
  const out = new Map<string, Leaf>()
  const walk = (node: MessageTree, prefix: string) => {
    for (const [key, value] of Object.entries(node)) {
      const path = prefix ? `${prefix}.${key}` : key
      if (typeof value === 'string' || isPlural(value)) out.set(path, value)
      else walk(value as MessageTree, path)
    }
  }
  walk(tree, '')
  flattenCache.set(tree, out)
  return out
}

const tokenCache = new Map<string, Token[]>()

function tokensOf(text: string): Token[] {
  let tokens = tokenCache.get(text)
  if (!tokens) {
    tokens = parseMessage(text)
    tokenCache.set(text, tokens)
  }
  return tokens
}

const pluralRulesCache = new Map<string, Intl.PluralRules>()

function pluralCategory(intlTag: string, count: number): Intl.LDMLPluralRule {
  let rules = pluralRulesCache.get(intlTag)
  if (!rules) {
    rules = new Intl.PluralRules(intlTag)
    pluralRulesCache.set(intlTag, rules)
  }
  return rules.select(count)
}

export function createTranslator(catalogs: Catalogs, locale: Locale, options: TranslatorOptions = {}): TFunction {
  const { onMissing = () => {}, formatters = SIMPLE_FORMATTERS } = options
  const active = flatten(catalogs[locale])
  const fallback = flatten(catalogs[FALLBACK_LOCALE])
  const intlTag = LOCALE_INFO[locale].intlTag

  function pick(leaf: Leaf | undefined, params: MessageParams | undefined): string | undefined {
    if (leaf === undefined) return undefined
    if (typeof leaf === 'string') return leaf || undefined
    const count = Number(params?.count)
    const category = Number.isFinite(count) ? pluralCategory(intlTag, count) : 'other'
    const chosen = category === 'zero' || category === 'two' || category === 'few' ? undefined : leaf[category]
    return chosen || leaf.other || undefined
  }

  function render(key: string, text: string, params: MessageParams | undefined): string {
    let out = ''
    for (const token of tokensOf(text)) {
      if (typeof token === 'string') {
        out += token
        continue
      }
      const value: MessageParam | undefined = params?.[token.name]
      if (value === undefined) {
        onMissing(key, locale)
        continue
      }
      switch (token.kind) {
        case 'text':
          // Una referencia se traduce en el idioma activo; el texto literal se inserta tal cual (Req 25.14).
          out += isRef(value) ? translate(value.key, value.params) : String(value)
          break
        case 'number':
          out += formatters.number(Number(value))
          break
        case 'percent':
          out += formatters.percent(Number(value))
          break
        case 'date':
          out += formatters.date(String(value))
          break
        case 'datetime':
          out += formatters.dateTime(String(value))
          break
        case 'usd':
          out += formatters.moneyWithCode(Number(value))
          break
        case 'duration':
          out += formatters.duration(Number(value))
          break
        case 'list':
          out += formatters.list(Array.isArray(value) ? (value as readonly string[]) : [String(value)])
          break
      }
    }
    return out
  }

  function translate(key: string, params?: MessageParams): string {
    const own = pick(active.get(key), params)
    if (own !== undefined) return render(key, own, params)
    onMissing(key, locale)
    const base = pick(fallback.get(key), params)
    if (base !== undefined) return render(key, base, params)
    // Solo ocurre con una clave inexistente en `es`, que el compilador impide.
    if (key === GENERIC_ERROR_KEY) return ''
    return translate(GENERIC_ERROR_KEY)
  }

  const hasKey = (key: string) => active.has(key) || fallback.has(key)

  const t = ((key: string, params?: MessageParams) => translate(key, params)) as TFunction
  Object.defineProperties(t, {
    locale: { value: locale, enumerable: true },
    message: { value: (descriptor: MessageDescriptor) => translate(descriptor.key, descriptor.params), enumerable: true },
    error: {
      value: (error: CodedError) => {
        const key = errorKeyFor(error)
        return hasKey(key) ? translate(key, error.params) : translate(GENERIC_ERROR_KEY)
      },
      enumerable: true,
    },
    text: { value: (value: DisplayText) => (isRef(value) ? translate(value.key, value.params) : value), enumerable: true },
  })
  return t
}
