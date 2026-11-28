/** Clave estable de la fuente de la aplicación (design 11, Req 16.3, edge case 10). */
import { toCustomRequirements } from '@/domain/validation/validateCustomRequirements'
import type { ApplicationSource, CustomRequirements } from '@/types'

/** Hash de 53 bits (cyrb53). Determinista y sin dependencias; no es criptográfico. */
function hash53(text: string): string {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i)
    h1 = Math.imul(h1 ^ code, 2654435761)
    h2 = Math.imul(h2 ^ code, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909)
  const value = 4294967296 * (2097151 & h2) + (h1 >>> 0)
  return value.toString(16).padStart(14, '0')
}

function normalizedFields(requirements: CustomRequirements): string {
  // Se normaliza otra vez para que la clave no dependa de espacios ni de filas vacías.
  const n = toCustomRequirements(requirements) ?? requirements
  // JSON con orden fijo de campos: separa los valores sin ambigüedad.
  return JSON.stringify([
    n.name,
    n.description,
    n.domain,
    n.domain === 'other' ? (n.domainOther ?? '') : '',
    n.objectives,
    n.features,
    n.userTypes,
  ])
}

/** `template:<id>` o `custom:<hash de los campos normalizados>`. */
export function sourceKey(source: ApplicationSource): string {
  if (source.kind === 'template') return `template:${source.templateId}`
  return `custom:${hash53(normalizedFields(source.requirements))}`
}