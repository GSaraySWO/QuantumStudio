/**
 * Mensajes de actividad por paso (Req 5.5, 5.6, 9.5, 9.6, design 20.3). Cada paso tiene tres variantes,
 * identificadas por su posición. Aquí solo hay claves: el texto vive en los diccionarios `activity` de cada idioma
 * y `{name}` se pasa como parámetro crudo. Sin dependencias de React.
 */
import type { MessageKey } from '@/i18n/keys'
import type { AssessmentStepId, GenerationStepId } from '@/types'
import { assessmentSteps, generationSteps } from '@/domain/steps'

const POSITIONS = ['m1', 'm2', 'm3'] as const

type ActivityKind = 'assessment' | 'generation'

function table<TStepId extends string>(kind: ActivityKind, ids: readonly TStepId[]): Readonly<Record<TStepId, readonly MessageKey[]>> {
  return Object.fromEntries(ids.map((id) => [id, POSITIONS.map((position) => `activity.${kind}.${id}.${position}` as MessageKey)])) as unknown as Record<
    TStepId,
    readonly MessageKey[]
  >
}

export const assessmentActivityKeys: Readonly<Record<AssessmentStepId, readonly MessageKey[]>> = table(
  'assessment',
  assessmentSteps.map((step) => step.id),
)

export const generationActivityKeys: Readonly<Record<GenerationStepId, readonly MessageKey[]>> = table(
  'generation',
  generationSteps.map((step) => step.id),
)

// Comprobación en compilación: cada combinación de paso y posición es una clave existente del diccionario.
type Position = (typeof POSITIONS)[number]
export type ActivityKeysAreValid = [
  `activity.assessment.${AssessmentStepId}.${Position}` extends MessageKey ? true : never,
  `activity.generation.${GenerationStepId}.${Position}` extends MessageKey ? true : never,
]