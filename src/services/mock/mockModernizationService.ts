/** Servicio mock de modernización: catálogo heredado y evaluación (Req 4, 5, 15; design 7.2). */
import { assessmentSteps } from '@/domain/steps'
import { assessmentActivityKeys } from '@/mocks/data/activityMessages'
import { legacyApplications } from '@/mocks/data/legacyApplications'
import type { ModernizationService } from '@/services/contracts'
import type { AssessmentResult } from '@/types'
import type { MockContext } from './infra/context'
import { createServiceError, throwIfAborted, toServiceError } from './infra/errors'
import { remainingDuration, runJob } from './infra/jobRunner'

export function createMockModernizationService(ctx: MockContext): ModernizationService {
  return {
    async listLegacyApplications(options) {
      try {
        throwIfAborted(options?.signal)
        await ctx.wait(options?.signal)
        ctx.failIfConfigured('catalog')
        return structuredClone([...legacyApplications])
      } catch (error) {
        throw toServiceError(error)
      }
    },

    async runAssessment(request, callbacks, options) {
      try {
        throwIfAborted(options?.signal)
        const application = request?.application
        if (!application || typeof application.id !== 'string' || typeof application.nameKey !== 'string' || application.nameKey.trim() === '') {
          throw createServiceError('VALIDATION')
        }
        // El nombre se pasa como referencia: se muestra en el idioma activo (design 20.3).
        const name = { key: application.nameKey }
        const durationMs = ctx.jobDuration(ctx.config.assessmentDurationMs)
        const startedAt = ctx.config.now()
        await runJob({
          steps: assessmentSteps,
          // Al reanudar, solo se reparte el tiempo de los pasos restantes.
          totalDurationMs: remainingDuration(assessmentSteps, durationMs, request.resumeFromStepIndex),
          resumeFromStepIndex: request.resumeFromStepIndex,
          runId: request.runId,
          messagesFor: (stepId) => assessmentActivityKeys[stepId].map((key) => ({ key, params: { name } })),
          random: ctx.random,
          injector: ctx.injector,
          failureTarget: 'assessment',
          callbacks,
          signal: options?.signal,
        })
        const result: AssessmentResult = {
          assessmentId: `assessment:${application.id}:${ctx.config.seed}`,
          applicationId: application.id,
          applicationName: name,
          status: 'completed',
          startedAt: startedAt.toISOString(),
          completedAt: new Date(startedAt.getTime() + durationMs).toISOString(),
          durationMs,
        }
        return result
      } catch (error) {
        throw toServiceError(error)
      }
    },
  }
}
