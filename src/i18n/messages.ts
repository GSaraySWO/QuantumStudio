/** Estructura de los diccionarios (design 19.2, 19.3). Solo tipos: no importa valores de `content/locales`. */
import type { es } from '@/content/locales/es'

/** Mensaje plural: se elige con `Intl.PluralRules` (design 19.5). `other` es obligatorio. */
export interface PluralMessage {
  one: string
  other: string
  many?: string
}

/** Hoja plural en la forma literal del diccionario canónico. */
export type PluralLeaf = { readonly one: string; readonly other: string }

/** Ensancha una estructura literal: texto pasa a `string` y las hojas plurales a `PluralMessage`. */
export type Widen<T> = T extends string
  ? string
  : T extends PluralLeaf
    ? PluralMessage
    : { -readonly [K in keyof T]: Widen<T[K]> }

/** Estructura que deben cumplir `en` y `pt-BR` (paridad en compilación, Req 24.11). */
export type Messages = Widen<typeof es>

/** Árbol genérico de mensajes, usado por el traductor en tiempo de ejecución y en pruebas. */
export interface MessageTree {
  [key: string]: string | PluralMessage | MessageTree
}
