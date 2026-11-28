const SCRIPT_UNSAFE = /[<>&\u2028\u2029]/g

function toUnicodeEscape(char: string): string {
  return `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`
}

/**
 * Serializa un valor a JSON seguro para incrustar dentro de un elemento `<script>`.
 * Tras `JSON.stringify`, reemplaza `< > &` y U+2028/U+2029 por `\uXXXX`, de modo que ningún
 * valor pueda cerrar el elemento (`</script`) ni abrir comentarios HTML. Los escapes siguen
 * siendo JSON válido: `JSON.parse` devuelve el valor original.
 * Lanza `TypeError` si el valor no es representable en JSON (por ejemplo `undefined`).
 */
export function serializeJsonForScript(value: unknown): string {
  const json = JSON.stringify(value) as string | undefined
  if (json === undefined) {
    throw new TypeError('serializeJsonForScript: el valor no es representable en JSON')
  }
  return json.replace(SCRIPT_UNSAFE, toUnicodeEscape)
}
