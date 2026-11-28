/** Claves de actividad por paso, para pruebas que no deben importar los mocks. */
import type { MessageKey } from '@/i18n/keys'

export const ACTIVITY_POSITIONS = ['m1', 'm2', 'm3'] as const

export function activityKeysFor(kind: 'assessment' | 'generation', stepId: string): MessageKey[] {
  return ACTIVITY_POSITIONS.map((position) => `activity.${kind}.${stepId}.${position}` as MessageKey)
}
