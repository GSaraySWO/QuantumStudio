/**
 * Ejecutor de trabajos simulados por pasos (design 5.2, Req 5.2 a 5.13, 9.2 a 9.13, 15.3 a 15.5, 15.9, 15.11).
 * Usa `delay`, por lo que `setTimeout` y los temporizadores falsos de Vitest lo controlan.
 */
import type { StepDefinition } from '@/domain/steps'
import type { JobCallbacks } from '@/services/contracts'
import type { MessageDescriptor } from '@/types'
import { createServiceError } from './errors'
import type { FailureInjector, FailureTarget } from './failureInjector'
import { delay } from './delay'
import type { SeededRandom } from './seededRandom'

export interface RunJobOptions<TStepId extends string> {
  steps: readonly StepDefinition<TStepId>[]
  /** Duración total de los pasos que se ejecutan en esta llamada, en ms. */
  totalDurationMs: number
  /** Pasos con índice menor se consideran ya completados y se omiten. */
  resumeFromStepIndex?: number
  runId: number
  /**
   * Descriptores de las variantes del mensaje de actividad de un paso, en orden de posición. Al menos dos.
   * La secuencia depende solo del paso, la posición y la semilla, nunca del idioma (design 20.3).
   */
  messagesFor: (stepId: TStepId) => readonly MessageDescriptor[]
  random: SeededRandom
  injector: FailureInjector
  failureTarget: Extract<FailureTarget, 'assessment' | 'generation'>
  callbacks: JobCallbacks<TStepId>
  signal?: AbortSignal
}

/**
 * Ejecuta los pasos en orden: cada uno emite `step-started`, una `activity` con un mensaje distinto a
 * mitad del paso y `step-completed`. El siguiente paso empieza solo cuando el anterior terminó.
 * Si el inyector falla un paso, emite `step-failed` y rechaza con un `ServiceError` con `stepId`.
 * Al cancelar rechaza con `ABORTED` sin emitir más eventos y sin dejar temporizadores.
 */
export async function runJob<TStepId extends string>(options: RunJobOptions<TStepId>): Promise<void> {
  const { steps, totalDurationMs, runId, signal, callbacks } = options
  const resumeFrom = options.resumeFromStepIndex ?? 0
  if (!Number.isInteger(resumeFrom) || resumeFrom < 0 || resumeFrom > steps.length) {
    throw createServiceError('VALIDATION')
  }
  if (!Number.isFinite(totalDurationMs) || totalDurationMs < 0) throw createServiceError('VALIDATION')
  if (signal?.aborted) throw createServiceError('ABORTED')

  const totalWeight = steps.reduce((sum, step) => sum + step.weight, 0)
  const remaining = steps.slice(resumeFrom)
  const remainingWeight = remaining.reduce((sum, step) => sum + step.weight, 0)
  let completedWeight = steps.slice(0, resumeFrom).reduce((sum, step) => sum + step.weight, 0)
  const percentOf = (weight: number) => Math.min(100, Math.floor((weight * 100) / totalWeight))

  // Fronteras acumuladas redondeadas: las duraciones de los pasos suman exactamente `totalDurationMs`.
  let elapsedWeight = 0
  let previousBoundary = 0

  for (const [offset, step] of remaining.entries()) {
    const stepIndex = resumeFrom + offset
    elapsedWeight += step.weight
    const boundary = Math.round((totalDurationMs * elapsedWeight) / remainingWeight)
    const duration = boundary - previousBoundary
    previousBoundary = boundary

    const messages = options.messagesFor(step.id)
    const first = options.random.int(0, Math.max(0, messages.length - 1))
    const startMessage = messages[first]
    if (!startMessage) throw createServiceError('VALIDATION')
    const activityMessage = messages[(first + 1) % messages.length] ?? startMessage
    const before = percentOf(completedWeight)

    callbacks.onEvent({ type: 'step-started', runId, stepId: step.id, stepIndex, activityMessage: startMessage, percent: before })

    const firstHalf = Math.floor(duration / 2)
    await delay(firstHalf, signal)

    const failure = options.injector.check(options.failureTarget, step.id)
    if (failure) {
      callbacks.onEvent({ type: 'step-failed', runId, stepId: step.id, stepIndex, error: failure })
      throw failure
    }

    callbacks.onEvent({ type: 'activity', runId, stepId: step.id, activityMessage, percent: percentOf(completedWeight + Math.floor(step.weight / 2)) })
    await delay(duration - firstHalf, signal)

    completedWeight += step.weight
    callbacks.onEvent({ type: 'step-completed', runId, stepId: step.id, stepIndex, percent: percentOf(completedWeight) })
  }
}

/** Parte de la duración total que corresponde a los pasos que aún faltan al reanudar desde esumeFromStepIndex. */
export function remainingDuration(steps: readonly StepDefinition<string>[], totalMs: number, resumeFromStepIndex = 0): number {
  const total = steps.reduce((sum, step) => sum + step.weight, 0)
  const done = steps.slice(0, Math.max(0, resumeFromStepIndex)).reduce((sum, step) => sum + step.weight, 0)
  return Math.round((totalMs * (total - done)) / total)
}
