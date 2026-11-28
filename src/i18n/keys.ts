/** Claves derivadas del diccionario canónico `es` (design 19.3). Solo tipos. */
import type { es } from '@/content/locales/es'
import type { PluralLeaf } from './messages'

type Join<P extends string, K extends string> = P extends '' ? K : `${P}.${K}`

/** Unión de rutas con punto hasta las hojas (texto o plural) de un diccionario. */
export type PathsOf<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string
    ? Join<P, K>
    : T[K] extends PluralLeaf
      ? Join<P, K>
      : PathsOf<T[K], Join<P, K>>
}[keyof T & string]

/** Valor (texto o plural) que está en la ruta `K` de `T`. */
export type ValueAt<T, K extends string> = K extends `${infer Head}.${infer Rest}`
  ? Head extends keyof T
    ? ValueAt<T[Head], Rest>
    : never
  : K extends keyof T
    ? T[K]
    : never

/** Clave de mensaje válida: ruta con punto a una hoja del diccionario `es`. */
export type MessageKey = PathsOf<typeof es>

/** Texto o plural literal de la clave `K` en el diccionario `es`. */
export type CanonicalValue<K extends MessageKey> = ValueAt<typeof es, K>
