/**
 * Verificación de exhaustividad: el compilador exige que `value` sea de tipo `never`,
 * y en tiempo de ejecución lanza un error si llega un valor inesperado.
 */
export function assertNever(value: never, context = 'valor'): never {
  let shown: string
  try {
    shown = JSON.stringify(value) ?? String(value)
  } catch {
    shown = String(value)
  }
  throw new Error(`${context} no manejado: ${shown}`)
}
