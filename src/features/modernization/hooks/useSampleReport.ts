import { useCallback } from 'react'
import { sampleReportUrl } from '@/domain/catalog/sampleReports'
import { useAsyncResource } from '@/hooks/useAsyncResource'
import type { RequestOptions } from '@/services/contracts'
import type { LegacyTechnology, ServiceError } from '@/types'

export function useSampleReport(technology: LegacyTechnology) {
  const url = sampleReportUrl(technology)
  const load = useCallback(async ({ signal }: RequestOptions) => {
    const response = await fetch(url, { signal })
    if (!response.ok) {
      throw { code: response.status === 404 ? 'NOT_FOUND' : 'NETWORK', retryable: true } satisfies ServiceError
    }
    const html = await response.text()
    const document = new DOMParser().parseFromString(html, 'text/html')
    // A SPA fallback can return HTTP 200 with the application shell instead of the report.
    if (!document.querySelector('.report-layout .report-main')) {
      throw { code: 'NOT_FOUND', retryable: true } satisfies ServiceError
    }
    return url
  }, [url])

  return useAsyncResource(load)
}
