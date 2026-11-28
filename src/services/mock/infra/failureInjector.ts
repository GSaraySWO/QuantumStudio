/** Inyección de fallos configurable para demostraciones y pruebas (Req 15.4, design D10). */
import type { FailureRule } from '@/services/contracts'
import { createServiceError } from './errors'
import type { ServiceError } from '@/types'

export type FailureTarget = FailureRule['target']

export interface FailureInjector {
  /**
   * Devuelve el error a informar para `target` (y `stepId` en trabajos) o `null`. Una regla `once`
   * falla una sola vez y después se deja pasar; `always` falla siempre.
   * Una regla de trabajo sin `stepId` aplica al primer paso que se ejecute.
   */
  check(target: FailureTarget, stepId?: string): ServiceError | null
}

export function createFailureInjector(rules: readonly FailureRule[]): FailureInjector {
  const consumed = new Set<number>()
  return {
    check(target, stepId) {
      const index = rules.findIndex((rule, i) => {
        if (rule.target !== target) return false
        if (rule.mode === 'once' && consumed.has(i)) return false
        return rule.stepId === undefined || rule.stepId === stepId
      })
      if (index < 0) return null
      const rule = rules[index]
      if (rule?.mode === 'once') consumed.add(index)
      return createServiceError('SIMULATED_FAILURE', stepId === undefined ? {} : { stepId })
    },
  }
}
