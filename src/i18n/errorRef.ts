/** Referencia traducible al mensaje de un error, para usarlo como parámetro de otro mensaje (design 20.2). */
import type { MessageRef } from '@/types/i18n'
import { isMessageKey } from './catalogKeys'
import { errorKeyFor, GENERIC_ERROR_KEY, type CodedError } from './errors'

/** `errors.service.<code>` o `errors.validation.<code>`; un código desconocido usa `errors.generic` (Req 25.12). */
export function errorRef(error: CodedError): MessageRef {
  const key = errorKeyFor(error)
  if (isMessageKey(key)) return error.params ? { key, params: error.params } : { key }
  return { key: GENERIC_ERROR_KEY as MessageRef['key'] }
}
