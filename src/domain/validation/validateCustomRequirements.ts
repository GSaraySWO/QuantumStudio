/** Validación y normalización de requisitos personalizados (design 8.3, Req 8.1 a 8.9, 8.18, 8.19). */
import type { CustomRequirements, CustomRequirementsDraft, ValidationIssue } from '@/types'
import {
  CUSTOM_LIST_FIELDS,
  customRequirementsRules,
  type CustomListField,
  type LengthRule,
} from './customRequirementsRules'
import { duplicateKey, normalizeList, normalizeText } from './normalize'

/** Códigos estables de validación. Su texto es `errors.validation.<code>` (design 20.4, Req 25.10). */
export type ValidationCode = 'required' | 'tooShort' | 'tooLong' | 'duplicate' | 'tooFewItems' | 'tooManyItems'
/** Campo del formulario al que se refiere un problema. */
export type CustomField = 'name' | 'description' | 'domain' | 'domainOther' | CustomListField
/** Código de un campo de texto. Los de longitud llevan `min` y `max` como parámetros. */
export type TextErrorCode = 'required' | 'tooShort' | 'tooLong'
/**
 * Problema de validación (`ValidationIssue`): campo, código y parámetros crudos. No contiene texto ni idioma,
 * por eso el mismo resultado se muestra en cualquier idioma activo.
 */
export interface FieldError extends ValidationIssue {
  field: CustomField
  code: TextErrorCode
  params?: { min: number; max: number }
}
/** Error de un elemento de lista. */
export interface ItemError extends ValidationIssue {
  field: CustomListField
  code: TextErrorCode | 'duplicate'
  params?: { min: number; max: number }
}
/** Error del tamaño de una lista (cantidad de filas). */
export interface ListSizeError extends ValidationIssue {
  field: CustomListField
  code: 'tooFewItems' | 'tooManyItems'
  params: { min: number; max: number }
}export interface ListErrors {
  /** Error de cantidad de elementos. */
  list?: ListSizeError
  /** Error por fila, con la misma longitud y posición que la lista; `undefined` si la fila es válida. */
  items: (ItemError | undefined)[]
}

export interface CustomRequirementsErrors {
  name?: FieldError
  description?: FieldError
  domain?: FieldError
  domainOther?: FieldError
  objectives?: ListErrors
  features?: ListErrors
  userTypes?: ListErrors
}

export interface CustomRequirementsValidation {
  valid: boolean
  errors: CustomRequirementsErrors
}

function validateText<F extends CustomField>(field: F, value: string, rule: LengthRule): (FieldError & { field: F }) | undefined {
  const text = normalizeText(value)
  if (text === '') return { field, code: 'required' }
  const params = { min: rule.min, max: rule.max }
  if (text.length < rule.min) return { field, code: 'tooShort', params }
  if (text.length > rule.max) return { field, code: 'tooLong', params }
  return undefined
}

/** Valida un solo campo de texto (validación al perder el foco, Req 8.11). */
export function validateName(value: string): FieldError | undefined {
  return validateText('name', value, customRequirementsRules.name)
}
export function validateDescription(value: string): FieldError | undefined {
  return validateText('description', value, customRequirementsRules.description)
}
export function validateDomainOther(value: string): FieldError | undefined {
  return validateText('domainOther', value, customRequirementsRules.domainOther)
}

/** Valida una lista. Devuelve `undefined` si es válida. */
export function validateList(
  field: CustomListField,
  values: readonly string[],
): ListErrors | undefined {
  const rule = customRequirementsRules[field]
  const seen = new Set<string>()
  const items = values.map((value): ItemError | undefined => {
    const error = validateText(field, value, rule.item)
    if (error) return error
    const key = duplicateKey(value)
    if (seen.has(key)) return { field, code: 'duplicate' }
    seen.add(key)
    return undefined
  })
  const size = values.length
  const list: ListSizeError | undefined =
    size < rule.minItems
      ? { field, code: 'tooFewItems', params: { min: rule.minItems, max: rule.maxItems } }
      : size > rule.maxItems
        ? { field, code: 'tooManyItems', params: { min: rule.minItems, max: rule.maxItems } }
        : undefined
  if (!list && items.every((item) => item === undefined)) return undefined
  return list ? { list, items } : { items }
}

/** Valida el borrador completo y devuelve los errores por campo y por elemento. */
export function validateCustomRequirements(
  draft: CustomRequirementsDraft,
): CustomRequirementsValidation {
  const errors: CustomRequirementsErrors = {}
  const name = validateName(draft.name)
  if (name) errors.name = name
  const description = validateDescription(draft.description)
  if (description) errors.description = description
  if (draft.domain === '') errors.domain = { field: 'domain', code: 'required' }
  if (draft.domain === 'other') {
    const other = validateDomainOther(draft.domainOther)
    if (other) errors.domainOther = other
  }
  for (const field of CUSTOM_LIST_FIELDS) {
    const result = validateList(field, draft[field])
    if (result) errors[field] = result
  }
  return { valid: Object.keys(errors).length === 0, errors }
}

/** Forma mínima aceptada por `toCustomRequirements`; `CustomRequirements` también la cumple. */
export type CustomRequirementsInput = Omit<CustomRequirementsDraft, 'domainOther'> & {
  domainOther?: string
}

/**
 * Recorta los textos y descarta los elementos vacíos. `domainOther` solo se conserva con el dominio
 * "other". Devuelve `null` si aún no hay dominio. No valida: úsese tras `validateCustomRequirements`.
 */
export function toCustomRequirements(draft: CustomRequirementsInput): CustomRequirements | null {
  if (draft.domain === '') return null
  const result: CustomRequirements = {
    name: normalizeText(draft.name),
    description: normalizeText(draft.description),
    domain: draft.domain,
    objectives: normalizeList(draft.objectives),
    features: normalizeList(draft.features),
    userTypes: normalizeList(draft.userTypes),
  }
  if (draft.domain === 'other') result.domainOther = normalizeText(draft.domainOther ?? '')
  return result
}