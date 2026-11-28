import { useEffect, useState } from 'react'
import { useServices } from '@/app/providers'
import { toServiceError } from '@/utils/serviceError'
import { useModernizationDispatch, useModernizationState } from '@/state'
import type { AsyncResource, ReportMetadata } from '@/types'

/** Carga los metadatos del informe una vez (se conservan en el estado) y permite reintentar (Req 6.3, 17.2). */
export function useReport(): { report: AsyncResource<ReportMetadata>; retry: () => void } {
  const { report: reportService } = useServices()
  const state = useModernizationState()
  const dispatch = useModernizationDispatch()
  const [attempt, setAttempt] = useState(0)
  const result = state.assessment.result
  const cached = state.report.status === 'success'

  useEffect(() => {
    if (!result || cached) return
    const controller = new AbortController()
    let settled = false
    dispatch({ type: 'REPORT_STARTED' })
    reportService.getReportMetadata(result, { signal: controller.signal }).then(
      (data) => {
        settled = true
        if (!controller.signal.aborted) dispatch({ type: 'REPORT_SUCCEEDED', data })
      },
      (reason: unknown) => {
        settled = true
        const error = toServiceError(reason)
        if (!controller.signal.aborted && error.code !== 'ABORTED') dispatch({ type: 'REPORT_FAILED', error })
      },
    )
    return () => {
      controller.abort()
      // Una carga interrumpida no debe dejar el recurso en `loading` para siempre.
      if (!settled) dispatch({ type: 'REPORT_RESET' })
    }
  }, [result, cached, attempt, reportService, dispatch])

  return { report: state.report, retry: () => setAttempt((n) => n + 1) }
}
