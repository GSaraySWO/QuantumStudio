import { useCallback, useEffect, useRef, useState } from 'react'
import { useAnnounce } from '@/app/providers'
import { stepNameKey, type StepKind } from '@/domain/steps'
import { errorRef } from '@/i18n/errorRef'
import type { RequestOptions, StepEvent } from '@/services/contracts'
import type { SimulationAction, SimulationState } from '@/types'
import { toServiceError } from '@/utils/serviceError'

/** Duración por defecto antes de navegar tras completar (Req 5.9, 9.10: siempre menos de 2 s). */
export const DEFAULT_COMPLETION_REDIRECT_MS = 1500

/** Identificador monótono: evita que eventos de una ejecución cancelada se confundan con los de la siguiente. */
let lastRunId = 0

interface RunArguments<TStepId extends string> extends RequestOptions {
  runId: number
  resumeFromStepIndex?: number
  onEvent: (event: StepEvent<TStepId>) => void
}

export interface UseSimulationRunnerOptions<TStepId extends string, TResult> {
  state: SimulationState<TStepId, TResult>
  stepIds: readonly TStepId[]
  /** Flujo de los pasos: los anuncios se construyen como descriptores a partir de los ids (design 20.3). */
  stepKind: StepKind
  dispatch: (action: SimulationAction<TStepId, TResult>) => void
  /** Llama al servicio. Debe rechazar con `ServiceError` y respetar `signal`. */
  run: (args: RunArguments<TStepId>) => Promise<TResult>
  /** Se invoca `completionRedirectMs` después de que esta visita complete la simulación. */
  onCompleted?: () => void
  completionRedirectMs?: number
}

export interface SimulationRunner {
  isRunning: boolean
  /** Verdadero solo si la transición a completada ocurrió durante esta visita. */
  justCompleted: boolean
  /** Reanuda desde el paso fallido. No hace nada si no hay un fallo o ya hay una ejecución activa. */
  retry: () => void
  /** Cancela la ejecución activa y devuelve la simulación al estado inicial. */
  cancel: () => void
}

/**
 * Ejecuta una simulación de forma idempotente (design 5.3, 5.4). Arranca sola si el estado está inactivo,
 * aborta al desmontar y nunca vuelve a ejecutar una simulación ya completada.
 */
export function useSimulationRunner<TStepId extends string, TResult>(
  options: UseSimulationRunnerOptions<TStepId, TResult>,
): SimulationRunner {
  const announce = useAnnounce()
  const [justCompleted, setJustCompleted] = useState(false)
  const optionsRef = useRef(options)
  const announceRef = useRef(announce)
  const activeRunRef = useRef<{ runId: number; controller: AbortController } | null>(null)

  useEffect(() => {
    optionsRef.current = options
    announceRef.current = announce
  })

  const launch = useCallback((resumeFromStepIndex?: number) => {
    const current = optionsRef.current
    const runId = ++lastRunId
    const controller = new AbortController()
    const active = { runId, controller }
    activeRunRef.current = active
    const isCurrent = () => activeRunRef.current === active && !controller.signal.aborted
    const { dispatch, stepIds, stepKind } = current
    const total = stepIds.length
    let inProgress: TStepId | null = null
    let failureReported = false

    dispatch(resumeFromStepIndex === undefined ? { type: 'START', runId, stepIds: [...stepIds] } : { type: 'RETRY', runId })

    const onEvent = (event: StepEvent<TStepId>) => {
      if (!isCurrent() || event.runId !== runId) return
      switch (event.type) {
        case 'step-started':
          inProgress = event.stepId
          dispatch({ type: 'STEP_STARTED', runId, stepId: event.stepId, activityMessage: event.activityMessage, percent: event.percent })
          announceRef.current({
            key: 'workflow.simulation.stepAnnouncement',
            params: { position: event.stepIndex + 1, total, label: { key: stepNameKey(stepKind, event.stepId) } },
          })
          break
        case 'activity':
          dispatch({ type: 'ACTIVITY', runId, stepId: event.stepId, activityMessage: event.activityMessage, percent: event.percent })
          break
        case 'step-completed':
          inProgress = null
          dispatch({ type: 'STEP_COMPLETED', runId, stepId: event.stepId, percent: event.percent })
          break
        case 'step-failed':
          failureReported = true
          inProgress = null
          dispatch({ type: 'STEP_FAILED', runId, stepId: event.stepId, error: event.error })
          announceRef.current({ key: 'workflow.simulation.failedAnnouncement', params: { message: errorRef(event.error) } }, 'assertive')
          break
      }
    }

    current
      .run({ runId, resumeFromStepIndex, signal: controller.signal, onEvent })
      .then(
        (result) => {
          if (!isCurrent()) return
          activeRunRef.current = null
          dispatch({ type: 'COMPLETE', runId, result })
          announceRef.current({ key: 'workflow.simulation.completedAnnouncement' })
          setJustCompleted(true)
        },
        (reason: unknown) => {
          const error = toServiceError(reason)
          if (!isCurrent() || error.code === 'ABORTED') return
          activeRunRef.current = null
          if (failureReported) return
          // El servicio falló sin informar un paso (por ejemplo, validación): se asigna al paso en curso o al primero pendiente.
          const fallbackId = inProgress ?? stepIds[resumeFromStepIndex ?? 0]
          if (fallbackId === undefined) return
          if (inProgress === null) {
            dispatch({ type: 'STEP_STARTED', runId, stepId: fallbackId, activityMessage: { key: stepNameKey(stepKind, fallbackId) }, percent: 0 })
          }
          dispatch({ type: 'STEP_FAILED', runId, stepId: fallbackId, error })
          announceRef.current({ key: 'workflow.simulation.failedAnnouncement', params: { message: errorRef(error) } }, 'assertive')
        },
      )
  }, [])

  // Arranque automático y cancelación al desmontar. Con StrictMode el ciclo efecto, limpieza, efecto genera una sola ejecución vigente.
  useEffect(() => {
    if (optionsRef.current.state.status === 'idle' && activeRunRef.current === null) launch()
    return () => {
      const active = activeRunRef.current
      if (!active) return
      active.controller.abort()
      activeRunRef.current = null
      optionsRef.current.dispatch({ type: 'CANCEL' })
    }
  }, [launch])

  const retry = useCallback(() => {
    const { state } = optionsRef.current
    if (state.status !== 'failed' || activeRunRef.current !== null) return
    const failedIndex = state.steps.findIndex((step) => step.status === 'failed')
    if (failedIndex < 0) return
    launch(failedIndex)
  }, [launch])

  const cancel = useCallback(() => {
    activeRunRef.current?.controller.abort()
    activeRunRef.current = null
    optionsRef.current.dispatch({ type: 'CANCEL' })
  }, [])

  const { completionRedirectMs = DEFAULT_COMPLETION_REDIRECT_MS } = options
  useEffect(() => {
    if (!justCompleted) return
    const timer = window.setTimeout(() => optionsRef.current.onCompleted?.(), completionRedirectMs)
    return () => window.clearTimeout(timer)
  }, [justCompleted, completionRedirectMs])

  return { isRunning: options.state.status === 'running', justCompleted, retry, cancel }
}

