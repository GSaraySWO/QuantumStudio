import { useEffect, useState } from 'react'
import { useServices } from '@/app/providers'
import { useNewAppDispatch, useNewAppState } from '@/state'
import type { RequestOptions } from '@/services/contracts'
import type { NewAppState, ServiceError } from '@/types'
import { toServiceError } from '@/utils/serviceError'

interface LoadHandlers<T> {
  start: () => void
  success: (data: T) => void
  failure: (error: ServiceError) => void
  reset: () => void
}

/** Inicia una carga cancelable. Devuelve la limpieza: aborta y, si no terminó, devuelve el recurso a `idle`. */
function startLoad<T>(load: (options: RequestOptions) => Promise<T>, handlers: LoadHandlers<T>): () => void {
  const controller = new AbortController()
  let settled = false
  handlers.start()
  load({ signal: controller.signal }).then(
    (data) => {
      settled = true
      if (!controller.signal.aborted) handlers.success(data)
    },
    (reason: unknown) => {
      settled = true
      const error = toServiceError(reason)
      if (!controller.signal.aborted && error.code !== 'ABORTED') handlers.failure(error)
    },
  )
  return () => {
    controller.abort()
    if (!settled) handlers.reset()
  }
}

export interface ResultArtifacts {
  artifacts: NewAppState['artifacts']
  retryApplication: () => void
  retryArchitecture: () => void
  retryCost: () => void
}

/**
 * Solicita la aplicación y la arquitectura en paralelo y el costo cuando la arquitectura está lista (design 8.6).
 * Los resultados se conservan en el estado por fuente, de modo que atrás y adelante no repiten solicitudes.
 */
export function useResultArtifacts(): ResultArtifacts {
  const { applicationGeneration, costEstimation } = useServices()
  const { source, artifacts } = useNewAppState()
  const dispatch = useNewAppDispatch()
  const [attempts, setAttempts] = useState({ application: 0, architecture: 0, cost: 0 })
  const bump = (key: keyof typeof attempts) => setAttempts((prev) => ({ ...prev, [key]: prev[key] + 1 }))

  const applicationCached = artifacts.application.status === 'success'
  const architectureCached = artifacts.architecture.status === 'success'
  const costCached = artifacts.costComparison.status === 'success'
  const architecture = artifacts.architecture.data

  useEffect(() => {
    if (!source || applicationCached) return
    return startLoad((options) => applicationGeneration.generateApplication(source, options), {
      start: () => dispatch({ type: 'ARTIFACT_STARTED', artifact: 'application' }),
      success: (data) => dispatch({ type: 'ARTIFACT_SUCCEEDED', artifact: 'application', data }),
      failure: (error) => dispatch({ type: 'ARTIFACT_FAILED', artifact: 'application', error }),
      reset: () => dispatch({ type: 'ARTIFACT_RESET', artifact: 'application' }),
    })
  }, [source, applicationCached, attempts.application, applicationGeneration, dispatch])

  useEffect(() => {
    if (!source || architectureCached) return
    return startLoad((options) => applicationGeneration.generateArchitecture(source, options), {
      start: () => dispatch({ type: 'ARTIFACT_STARTED', artifact: 'architecture' }),
      success: (data) => dispatch({ type: 'ARTIFACT_SUCCEEDED', artifact: 'architecture', data }),
      failure: (error) => dispatch({ type: 'ARTIFACT_FAILED', artifact: 'architecture', error }),
      reset: () => dispatch({ type: 'ARTIFACT_RESET', artifact: 'architecture' }),
    })
  }, [source, architectureCached, attempts.architecture, applicationGeneration, dispatch])

  useEffect(() => {
    if (!architecture || costCached) return
    return startLoad((options) => costEstimation.estimateRegionalCosts(architecture, options), {
      start: () => dispatch({ type: 'ARTIFACT_STARTED', artifact: 'costComparison' }),
      success: (data) => dispatch({ type: 'ARTIFACT_SUCCEEDED', artifact: 'costComparison', data }),
      failure: (error) => dispatch({ type: 'ARTIFACT_FAILED', artifact: 'costComparison', error }),
      reset: () => dispatch({ type: 'ARTIFACT_RESET', artifact: 'costComparison' }),
    })
  }, [architecture, costCached, attempts.cost, costEstimation, dispatch])

  return {
    artifacts,
    retryApplication: () => bump('application'),
    retryArchitecture: () => bump('architecture'),
    retryCost: () => bump('cost'),
  }
}
