/** Descriptores de mensaje (design 20.1). Servicios y dominio pueden importar solo este módulo y los tipos. */
import type { MessageDescriptor, MessageParams } from '@/types/i18n'
import type { MessageKey } from './keys'
import type { ParamsArgs } from './params'

/** Crea un descriptor serializable y con tipos comprobados. No resuelve texto ni conoce el idioma. */
export function msg<K extends MessageKey>(key: K, ...args: ParamsArgs<K>): MessageDescriptor<K> {
  const params = args[0] as MessageParams | undefined
  return params === undefined ? { key } : { key, params }
}
