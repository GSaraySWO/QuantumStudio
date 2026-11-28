/**
 * Catálogos de prueba en los que `en` y `pt-BR` llevan un prefijo visible sobre el texto `es`. Permiten comprobar
 * que un texto cambió de idioma sin depender de la redacción final de las traducciones.
 */
import { catalogs } from '@/i18n/catalogs'
import type { MessageTree } from '@/i18n/messages'
import type { Catalogs } from '@/i18n/translator'

function prefixTree(tree: MessageTree, prefix: string): MessageTree {
  const out: MessageTree = {}
  for (const [key, value] of Object.entries(tree)) {
    if (typeof value === 'string') out[key] = `${prefix} ${value}`
    else if (typeof value.one === 'string' && typeof value.other === 'string') {
      out[key] = { one: `${prefix} ${value.one}`, other: `${prefix} ${String(value.other)}` }
    } else out[key] = prefixTree(value as MessageTree, prefix)
  }
  return out
}

export function pseudoCatalogs(): Catalogs {
  const es = catalogs.es as unknown as MessageTree
  return { es, en: prefixTree(es, '[en]'), 'pt-BR': prefixTree(es, '[pt]') }
}
