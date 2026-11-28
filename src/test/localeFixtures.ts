/** Utilidades de prueba para diccionarios (design 14.8). No se usan en código de producción. */
import { catalogs } from '@/i18n/catalogs'
import { createFormatters } from '@/i18n/formatters'
import { LOCALES } from '@/i18n/locales'
import type { MessageTree, PluralMessage } from '@/i18n/messages'
import { parseMessage, placeholderSignature } from '@/i18n/placeholders'
import { createTranslator, type Catalogs, type TFunction } from '@/i18n/translator'
import type { Locale } from '@/types/i18n'

export type Leaf = string | PluralMessage

export function isPluralLeaf(value: unknown): value is PluralMessage {
  return typeof value === 'object' && value !== null && typeof (value as PluralMessage).one === 'string' && typeof (value as PluralMessage).other === 'string'
}

/** Aplana un diccionario a `ruta → hoja`. */
export function flattenCatalog(tree: MessageTree): Map<string, Leaf> {
  const out = new Map<string, Leaf>()
  const walk = (node: MessageTree, prefix: string) => {
    for (const [key, value] of Object.entries(node)) {
      const path = prefix ? `${prefix}.${key}` : key
      if (typeof value === 'string' || isPluralLeaf(value)) out.set(path, value)
      else walk(value as MessageTree, path)
    }
  }
  walk(tree, '')
  return out
}

/** Textos de una hoja: uno si es texto, todas las categorías si es plural. */
export function textsOf(leaf: Leaf): string[] {
  return typeof leaf === 'string' ? [leaf] : Object.values(leaf).filter((v): v is string => typeof v === 'string')
}

export type Problem = { locale: Locale; key: string; kind: string; detail?: string }

/** Compara cada idioma con `es`: claves, textos vacíos, forma plural, marcadores y gramática. */
export function checkCatalogs(all: Catalogs): Problem[] {
  const problems: Problem[] = []
  const base = flattenCatalog(all.es)
  for (const locale of LOCALES) {
    const flat = flattenCatalog(all[locale])
    for (const key of base.keys()) {
      if (!flat.has(key)) problems.push({ locale, key, kind: 'missing' })
    }
    for (const [key, leaf] of flat) {
      const reference = base.get(key)
      if (!reference) {
        problems.push({ locale, key, kind: 'extra' })
        continue
      }
      if (typeof leaf !== typeof reference) {
        problems.push({ locale, key, kind: 'shape' })
        continue
      }
      for (const text of textsOf(leaf)) {
        if (text.trim() === '') problems.push({ locale, key, kind: 'empty' })
        else {
          if (/<\/?[a-z][^>]*>/i.test(text)) problems.push({ locale, key, kind: 'html' })
          try {
            parseMessage(text)
          } catch (error) {
            problems.push({ locale, key, kind: 'grammar', detail: (error as Error).message })
          }
        }
      }
      if (isPluralLeaf(leaf) && !leaf.other) problems.push({ locale, key, kind: 'plural-other' })
      try {
        const expected = signatureOf(reference)
        const actual = signatureOf(leaf)
        if (expected !== actual) problems.push({ locale, key, kind: 'placeholders', detail: `${actual} != ${expected}` })
      } catch {
        // El error de gramática ya se informó arriba.
      }
    }
  }
  return problems
}

/** Firma de marcadores de una hoja: para planes, la unión de todas las categorías más `count`. */
function signatureOf(leaf: Leaf): string {
  if (typeof leaf === 'string') return placeholderSignature(leaf).join(',')
  const names = new Set<string>()
  for (const text of [leaf.other, leaf.one]) for (const s of placeholderSignature(text)) names.add(s)
  return [...names].sort().join(',')
}

export function describeProblems(problems: Problem[]): string {
  return problems.map((p) => `${p.locale} ${p.key} (${p.kind}${p.detail ? `: ${p.detail}` : ''})`).join('\n')
}

/** Traductor de un idioma, para aserciones en pruebas. Lanza si falta una clave (design 19.6). */
export function tFor(locale: Locale): TFunction {
  return createTranslator(catalogs, locale, {
    formatters: createFormatters(locale),
    onMissing: (key, loc) => {
      throw new Error(`Falta la clave "${key}" en ${loc}`)
    },
  })
}

/** Comprueba que cada clave resuelve a texto no vacío en los tres idiomas. Para pruebas de referencias estáticas. */
export function expectKeysResolveInAllLocales(keys: readonly string[], source = 'datos'): void {
  const missing: string[] = []
  for (const locale of LOCALES) {
    const flat = flattenCatalog(catalogs[locale])
    for (const key of keys) {
      const leaf = flat.get(key)
      if (leaf === undefined || textsOf(leaf).every((text) => text.trim() === '')) missing.push(`${locale}: ${key}`)
    }
  }
  if (missing.length > 0) throw new Error(`Claves sin texto en ${source}:\n${missing.join('\n')}`)
}
