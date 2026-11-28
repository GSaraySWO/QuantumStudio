/** Parámetros tipados derivados del texto literal `es` (design 19.4). Solo tipos. */
import type { CanonicalValue, MessageKey, ValueAt } from './keys'
import type { PluralLeaf } from './messages'
import type { MessageRef } from '@/types/i18n'

/** Quita las llaves literales `{{` y `}}` antes de buscar marcadores. */
type StripEscapes<S extends string> = S extends `${infer A}{{${infer B}`
  ? StripEscapes<`${A}${B}`>
  : S extends `${infer A}}}${infer B}`
    ? StripEscapes<`${A}${B}`>
    : S

/** Cuerpos de marcador (`name` o `name:kind`) de un texto. */
type Bodies<S extends string> = S extends `${string}{${infer Body}}${infer Rest}` ? Body | Bodies<Rest> : never

type KindType<K extends string> = K extends 'number' | 'percent' | 'usd' | 'duration'
  ? number
  : K extends 'date' | 'datetime'
    ? string
    : K extends 'list'
      ? readonly string[]
      : never

type NameOf<B extends string> = B extends `${infer N}:${string}` ? N : B
/** Un marcador de texto acepta texto literal, un número o una referencia a otra clave (`MessageRef`). */
type TypeOf<B extends string> = B extends `${string}:${infer K}` ? KindType<K> : string | number | MessageRef

type Simplify<T> = { [K in keyof T]: T[K] } & {}

/** Mapa nombre → tipo de parámetro para un texto con marcadores. */
export type ParamsOfText<S extends string> = Simplify<{
  [B in Bodies<StripEscapes<S>> as NameOf<B>]: TypeOf<B>
}>

/** Mapa de parámetros de un valor de diccionario. Un plural exige además `count: number`. */
export type ParamsOfValue<V> = V extends string
  ? ParamsOfText<V>
  : V extends PluralLeaf
    ? Simplify<Omit<ParamsOfText<V['other']> & ParamsOfText<V['one']>, 'count'> & { count: number }>
    : never

/** Parámetros de la clave `K` del diccionario `D` (genérico, para pruebas con diccionarios locales). */
export type ParamsIn<D, K extends string> = ParamsOfValue<ValueAt<D, K>>

/** Argumentos restantes: ninguno si no hay marcadores, un objeto de parámetros si los hay. */
export type ArgsFor<P> = [keyof P] extends [never] ? [] : [params: P]

/** Parámetros de la clave `K` del diccionario `es`. */
export type ParamsOf<K extends MessageKey> = ParamsOfValue<CanonicalValue<K>>

/** Argumentos de `t(key, ...args)` y de `msg(key, ...args)`. */
export type ParamsArgs<K extends MessageKey> = ArgsFor<ParamsOf<K>>
