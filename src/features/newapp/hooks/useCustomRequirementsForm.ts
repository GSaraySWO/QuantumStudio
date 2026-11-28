import { useCallback, useMemo, useState } from 'react'
import { customRequirementsRules, toCustomRequirements, validateCustomRequirements, type CustomListField, type CustomRequirementsErrors } from '@/domain/validation'
import { useNewAppDispatch, useNewAppState } from '@/state'
import type { CustomRequirements, CustomRequirementsDraft } from '@/types'

export type TextField = 'name' | 'description' | 'domain' | 'domainOther'
export type FormField = TextField | CustomListField

export interface FocusRequest {
  /** Clave `data-focus-key` del control: `name`, `objectives:2`, etc. */
  key: string
  /** Cambia en cada solicitud para volver a mover el foco aunque la clave se repita. */
  token: number
}

const FIELD_ORDER: readonly FormField[] = ['name', 'description', 'domain', 'domainOther', 'objectives', 'features', 'userTypes']

export interface CustomRequirementsForm {
  draft: CustomRequirementsDraft
  /** Errores que ya se pueden mostrar: campos tocados o tras un intento de envío. */
  errors: CustomRequirementsErrors
  valid: boolean
  focusRequest: FocusRequest | null
  setText: (field: TextField, value: string) => void
  setItem: (field: CustomListField, index: number, value: string) => void
  addItem: (field: CustomListField) => void
  removeItem: (field: CustomListField, index: number) => void
  blur: (field: FormField) => void
  /** Valida todo. Devuelve los requisitos recortados o `null` y solicita el foco al primer campo inválido. */
  submit: () => CustomRequirements | null
}

function firstInvalidKey(errors: CustomRequirementsErrors): string | null {
  for (const field of FIELD_ORDER) {
    const error = errors[field]
    if (!error) continue
    if (field === 'objectives' || field === 'features' || field === 'userTypes') {
      const list = errors[field]
      const index = list?.items.findIndex((item) => item !== undefined) ?? -1
      return `${field}:${index >= 0 ? index : 0}`
    }
    return field
  }
  return null
}

/** Estado y validación del formulario de requisitos. El borrador vive en el estado del flujo (Req 8.11 a 8.14, 8.16). */
export function useCustomRequirementsForm(): CustomRequirementsForm {
  const { customDraft: draft } = useNewAppState()
  const dispatch = useNewAppDispatch()
  const [touched, setTouched] = useState<ReadonlySet<FormField>>(new Set())
  const [focusRequest, setFocusRequest] = useState<FocusRequest | null>(null)
  const validation = useMemo(() => validateCustomRequirements(draft), [draft])

  const touch = useCallback((fields: readonly FormField[]) => setTouched((prev) => new Set([...prev, ...fields])), [])

  const errors = useMemo(() => {
    const visible: CustomRequirementsErrors = {}
    for (const field of FIELD_ORDER) {
      if (touched.has(field) && validation.errors[field]) Object.assign(visible, { [field]: validation.errors[field] })
    }
    return visible
  }, [touched, validation])

  const setList = useCallback(
    (field: CustomListField, update: (items: readonly string[]) => string[]) => {
      dispatch({ type: 'UPDATE_DRAFT', draft: { [field]: update(draft[field]) } })
    },
    [dispatch, draft],
  )

  return {
    draft,
    errors,
    valid: validation.valid,
    focusRequest,
    setText: (field, value) => dispatch({ type: 'UPDATE_DRAFT', draft: field === 'domain' ? { domain: value as CustomRequirementsDraft['domain'] } : { [field]: value } }),
    setItem: (field, index, value) => setList(field, (items) => items.map((item, position) => (position === index ? value : item))),
    addItem: (field) =>
      setList(field, (items) => (items.length >= customRequirementsRules[field].maxItems ? [...items] : [...items, ''])),
    removeItem: (field, index) => setList(field, (items) => (items.length <= 1 ? [...items] : items.filter((_, position) => position !== index))),
    blur: (field) => touch([field]),
    submit: () => {
      touch(FIELD_ORDER)
      if (!validation.valid) {
        const key = firstInvalidKey(validation.errors)
        if (key) setFocusRequest((prev) => ({ key, token: (prev?.token ?? 0) + 1 }))
        return null
      }
      return toCustomRequirements(draft)
    },
  }
}
