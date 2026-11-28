import { useCallback } from 'react'
import { useServices } from '@/app/providers'
import { useAsyncResource, type UseAsyncResourceResult } from '@/hooks/useAsyncResource'
import type { ApplicationTemplate } from '@/types'

/** Carga las plantillas por el servicio, con estados de carga, error y reintento (Req 7.1). */
export function useTemplates(): UseAsyncResourceResult<readonly ApplicationTemplate[]> {
  const { applicationGeneration } = useServices()
  const load = useCallback((options: { signal?: AbortSignal }) => applicationGeneration.listTemplates(options), [applicationGeneration])
  return useAsyncResource(load)
}
