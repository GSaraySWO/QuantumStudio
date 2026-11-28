/** Normalización de texto del formulario (Req 8.18, 8.19). */

/** Recorta espacios; un valor solo con espacios queda vacío. */
export function normalizeText(value: string): string {
  return value.trim()
}

/**
 * Clave de comparación de duplicados sin distinguir mayúsculas. Independiente del idioma (D24): forma NFC y
 * `toLowerCase()`, que no depende de la configuración regional.
 */
export function duplicateKey(value: string): string {
  return value.trim().normalize('NFC').toLowerCase()
}

/** Recorta cada elemento y descarta los vacíos, conservando el orden. */
export function normalizeList(items: readonly string[]): string[] {
  return items.map(normalizeText).filter((item) => item !== '')
}