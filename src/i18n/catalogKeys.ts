/** Comprobación en tiempo de ejecución de claves de mensaje, para valores que llegan sin tipo (por ejemplo, el estado del router). */
import { catalogs } from './catalogs'
import type { MessageKey } from './keys'

let known: ReadonlySet<string> | undefined

function collect(node: unknown, prefix: string, out: Set<string>): void {
  if (typeof node === 'string') {
    out.add(prefix)
    return
  }
  if (typeof node !== 'object' || node === null) return
  const record = node as Record<string, unknown>
  if (typeof record.other === 'string' && typeof record.one === 'string') {
    out.add(prefix)
    return
  }
  for (const [key, value] of Object.entries(record)) collect(value, prefix ? `${prefix}.${key}` : key, out)
}

/** Indica si un valor es una clave existente del diccionario `es`. */
export function isMessageKey(value: unknown): value is MessageKey {
  if (typeof value !== 'string') return false
  if (!known) {
    const set = new Set<string>()
    collect(catalogs.es, '', set)
    known = set
  }
  return known.has(value)
}
