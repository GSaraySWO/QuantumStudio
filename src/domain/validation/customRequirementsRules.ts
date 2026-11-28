/** Única fuente de los límites del formulario de requisitos (design 8.3, Req 8.3 a 8.9). */

export interface LengthRule {
  readonly min: number
  readonly max: number
}

export interface ListRule {
  readonly minItems: number
  readonly maxItems: number
  readonly item: LengthRule
}

export const customRequirementsRules = {
  name: { min: 3, max: 60 },
  description: { min: 20, max: 500 },
  domainOther: { min: 3, max: 50 },
  objectives: { minItems: 1, maxItems: 5, item: { min: 5, max: 120 } },
  features: { minItems: 1, maxItems: 10, item: { min: 3, max: 80 } },
  userTypes: { minItems: 1, maxItems: 6, item: { min: 3, max: 40 } },
} as const satisfies {
  name: LengthRule
  description: LengthRule
  domainOther: LengthRule
  objectives: ListRule
  features: ListRule
  userTypes: ListRule
}

export type CustomListField = 'objectives' | 'features' | 'userTypes'

export const CUSTOM_LIST_FIELDS: readonly CustomListField[] = ['objectives', 'features', 'userTypes']