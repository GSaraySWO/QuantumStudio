/**
 * Estado de traducción (tarea 25.6, design 19.10, 14.8): ninguna clave de `en` o `pt-BR` conserva el texto `es`
 * salvo las de la lista explícita, cada una con su motivo. Detecta valores sembrados que nadie tradujo.
 */
import { catalogs } from '@/i18n/catalogs'
import type { MessageTree } from '@/i18n/messages'
import type { Catalogs } from '@/i18n/translator'
import { flattenCatalog, textsOf } from '@/test/localeFixtures'
import type { Locale } from '@/types/i18n'
import { PROVISIONAL_KEYS, TRANSLATION_ALLOW_LIST } from '../translationAllowList'

type Target = Exclude<Locale, 'es'>

/** Claves de `locale` cuyo texto es idéntico al de `es` y que no están permitidas. */
export function untranslatedKeys(all: Catalogs, locale: Target): string[] {
  const base = flattenCatalog(all.es)
  const allowed = new Set(TRANSLATION_ALLOW_LIST.filter((entry) => entry.locales.includes(locale)).map((entry) => entry.key))
  const out: string[] = []
  for (const [key, leaf] of flattenCatalog(all[locale])) {
    const reference = base.get(key)
    if (!reference || allowed.has(key)) continue
    const same = JSON.stringify(textsOf(reference)) === JSON.stringify(textsOf(leaf))
    if (same) out.push(key)
  }
  return out
}

describe('estado de traducción (tarea 25.6)', () => {
  it.each<Target>(['en', 'pt-BR'])('%s no tiene valores sin traducir fuera de la lista permitida', (locale) => {
    expect(untranslatedKeys(catalogs as unknown as Catalogs, locale)).toEqual([])
  })

  it('cada excepción de la lista sigue siendo idéntica (no quedan excepciones obsoletas) y tiene motivo', () => {
    const base = flattenCatalog(catalogs.es as unknown as MessageTree)
    for (const entry of TRANSLATION_ALLOW_LIST) {
      expect(entry.note.trim(), entry.key).not.toBe('')
      for (const locale of entry.locales) {
        const value = flattenCatalog(catalogs[locale] as unknown as MessageTree).get(entry.key)
        const reference = base.get(entry.key)
        expect(value, `${locale} ${entry.key}`).toBeDefined()
        expect(JSON.stringify(textsOf(value!)), `${locale} ${entry.key} ya está traducida: retírela de la lista`).toBe(JSON.stringify(textsOf(reference!)))
      }
    }
  })

  it('las claves provisionales (A17, A24) existen y, salvo los nombres de producto, están traducidas', () => {
    const allowed = new Set(TRANSLATION_ALLOW_LIST.map((entry) => entry.key))
    for (const { key } of PROVISIONAL_KEYS) {
      for (const locale of ['en', 'pt-BR'] as const) {
        const value = flattenCatalog(catalogs[locale] as unknown as MessageTree).get(key)
        expect(value, `${locale} ${key}`).toBeDefined()
        if (!allowed.has(key)) expect(untranslatedKeys(catalogs as unknown as Catalogs, locale)).not.toContain(key)
      }
    }
  })

  it('un valor sembrado con el texto es hace fallar el control', () => {
    const seeded = structuredClone(catalogs) as unknown as { es: MessageTree; en: MessageTree; 'pt-BR': MessageTree }
    ;(seeded.en.common as MessageTree).loading = (catalogs.es.common as MessageTree).loading as string
    ;((seeded['pt-BR'].cost as MessageTree).notice as MessageTree).illustrative = (catalogs.es.cost.notice as MessageTree).illustrative as string
    expect(untranslatedKeys(seeded as unknown as Catalogs, 'en')).toEqual(['common.loading'])
    expect(untranslatedKeys(seeded as unknown as Catalogs, 'pt-BR')).toEqual(['cost.notice.illustrative'])
  })
})
