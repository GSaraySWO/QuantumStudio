/**
 * Pruebas de tipos (tarea 21.1). Se comprueban con `npm run typecheck`: cada `@ts-expect-error` debe
 * seguir fallando y cada línea sin él debe compilar.
 */
import { msg } from '../descriptor'
import type { MessageKey, PathsOf, ValueAt } from '../keys'
import type { Messages, PluralMessage, Widen } from '../messages'
import type { ArgsFor, ParamsIn } from '../params'
import type { MessageRef } from '@/types/i18n'

export const dict = {
  plain: { hello: 'Hola' },
  greet: { user: 'Hola, {name}' },
  count: { apps: { one: '{count} aplicación', other: '{count} aplicaciones' } },
  fmt: {
    all: '{n:number} {p:percent} {d:date} {dt:datetime} {c:usd} {ms:duration} {items:list} {who}',
    escaped: 'Llaves {{literales}} y {x}',
  },
  other: { other: 'Otro', nested: { other: 'x' } },
} as const

type Dict = typeof dict
type Key = PathsOf<Dict>

// Claves derivadas: hojas de texto y plurales; un objeto con `other` y sin `one` es un espacio de nombres.
const k1: Key = 'plain.hello'
const k2: Key = 'count.apps'
const k3: Key = 'other.nested.other'
// @ts-expect-error una ruta inexistente no es una clave
const kBad: Key = 'plain.nope'
// @ts-expect-error un espacio de nombres no es una hoja
const kNs: Key = 'plain'
void [k1, k2, k3, kBad, kNs]

type V = ValueAt<Dict, 'greet.user'>
const v: V = 'Hola, {name}'
void v

// Parámetros.
type Expect<T extends true> = T
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false

export type Checks = [
  Expect<Equal<ArgsFor<ParamsIn<Dict, 'plain.hello'>>, []>>,
  Expect<Equal<ParamsIn<Dict, 'greet.user'>, { name: string | number | MessageRef }>>,
  Expect<Equal<ParamsIn<Dict, 'count.apps'>, { count: number }>>,
  Expect<
    Equal<
      ParamsIn<Dict, 'fmt.all'>,
      {
        n: number
        p: number
        d: string
        dt: string
        c: number
        ms: number
        items: readonly string[]
        who: string | number | MessageRef
      }
    >
  >,
  // `{{` y `}}` no son marcadores.
  Expect<Equal<ParamsIn<Dict, 'fmt.escaped'>, { x: string | number | MessageRef }>>,
]

const greetOk: ParamsIn<Dict, 'greet.user'> = { name: 'Ana' }
// @ts-expect-error falta un parámetro
const greetMissing: ParamsIn<Dict, 'greet.user'> = {}
// @ts-expect-error tipo incorrecto
const countWrong: ParamsIn<Dict, 'count.apps'> = { count: '2' }
// @ts-expect-error parámetro adicional
const greetExtra: ParamsIn<Dict, 'greet.user'> = { name: 'Ana', extra: 1 }
void [greetOk, greetMissing, countWrong, greetExtra]

// Un plural sin `other` no cumple la forma de los diccionarios.
// @ts-expect-error falta `other`
const badPlural: PluralMessage = { one: 'x' }
void badPlural
type Wide = Widen<Dict>
const wide: Wide = {
  plain: { hello: 'Hello' },
  greet: { user: 'Hi' },
  count: { apps: { one: 'a', other: 'b' } },
  fmt: { all: '', escaped: '' },
  other: { other: 'o', nested: { other: 'n' } },
}
// @ts-expect-error `count.apps` es plural, no texto
const wideBad: Wide = { ...wide, count: { apps: 'x' } }
void [wide, wideBad]

// Las claves y los parámetros reales de `es` (semilla).
const reserved: MessageKey = 'common.actions.retry'
const descriptor = msg('common.actions.retry')
// @ts-expect-error una clave desconocida no compila
msg('common.actions.unknown')
// @ts-expect-error esta clave no admite parámetros
msg('common.actions.retry', { name: 'x' })
void [reserved, descriptor]

// `en` y `pt-BR` deben declararse contra la estructura de `es`.
export type Parity = Messages['common']['actions']['retry'] extends string ? true : never
