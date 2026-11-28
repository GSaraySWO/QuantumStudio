/** Servicio mock de informes (Req 6.3, 6.7, 15; design 7.2). */
import type { ReportService } from '@/services/contracts'
import type { ReportMetadata } from '@/types'
import type { MockContext } from './infra/context'
import { createServiceError, throwIfAborted, toServiceError } from './infra/errors'

/** Texto visible no vacío: literal o referencia a una clave. */
function isDisplayText(value: unknown): boolean {
  if (typeof value === 'string') return value.trim() !== ''
  return typeof value === 'object' && value !== null && typeof (value as { key?: unknown }).key === 'string' && (value as { key: string }).key !== ''
}
export function createMockReportService(ctx: MockContext): ReportService {
  return {
    async getReportMetadata(result, options) {
      try {
        throwIfAborted(options?.signal)
        await ctx.wait(options?.signal)
        ctx.failIfConfigured('report')
        const valid =
          !!result &&
          typeof result.assessmentId === 'string' &&
          result.assessmentId !== '' &&
          isDisplayText(result.applicationName) &&
          Number.isFinite(result.durationMs) &&
          result.durationMs >= 0
        if (!valid) throw createServiceError('VALIDATION')
        const metadata: ReportMetadata = {
          reportId: `report:${result.assessmentId}:${ctx.config.seed}`,
          assessmentId: result.assessmentId,
          applicationName: result.applicationName,
          status: result.status,
          generatedAt: ctx.config.now().toISOString(),
          durationMs: result.durationMs,
          engine: 'simulated',
          isSimulated: true,
        }
        return metadata
      } catch (error) {
        throw toServiceError(error)
      }
    },
  }
}
