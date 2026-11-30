/** Servicio mock de generación: plantillas, generación, HTML y arquitectura (Req 7, 9, 10, 11, 15; design 7.2). */
import { generateArchitecture } from '@/domain/architecture'
import { templateDemoUrl } from '@/domain/catalog/templateDemos'
import type { GeneratedHtml } from '@/domain/html/generateApplicationHtml'
import { generationSteps } from '@/domain/steps'
import { generationActivityKeys } from '@/mocks/data/activityMessages'
import { applicationTemplates } from '@/mocks/data/templates'
import type { ApplicationGenerationService } from '@/services/contracts'
import type { GeneratedApplication, GenerationResult } from '@/types'
import { slugify } from '@/utils/slugify'
import type { MockContext } from './infra/context'
import { createServiceError, throwIfAborted, toServiceError } from './infra/errors'
import { remainingDuration, runJob } from './infra/jobRunner'
import { resolveSource } from './sourceValidation'

export function createMockApplicationGenerationService(ctx: MockContext): ApplicationGenerationService {
  return {
    async listTemplates(options) {
      try {
        throwIfAborted(options?.signal)
        await ctx.wait(options?.signal)
        ctx.failIfConfigured('templates')
        return structuredClone([...applicationTemplates])
      } catch (error) {
        throw toServiceError(error)
      }
    },

    async runGeneration(request, callbacks, options) {
      try {
        throwIfAborted(options?.signal)
        const { key, name } = resolveSource(request?.source)
        const durationMs = ctx.jobDuration(ctx.config.generationDurationMs)
        const startedAt = ctx.config.now()
        await runJob({
          steps: generationSteps,
          totalDurationMs: remainingDuration(generationSteps, durationMs, request.resumeFromStepIndex),
          resumeFromStepIndex: request.resumeFromStepIndex,
          runId: request.runId,
          messagesFor: (stepId) => generationActivityKeys[stepId].map((key) => ({ key, params: { name } })),
          random: ctx.random,
          injector: ctx.injector,
          failureTarget: 'generation',
          callbacks,
          signal: options?.signal,
        })
        const result: GenerationResult = {
          generationId: `generation:${key}:${ctx.config.seed}`,
          sourceKey: key,
          applicationName: name,
          completedAt: new Date(startedAt.getTime() + durationMs).toISOString(),
          durationMs,
        }
        return result
      } catch (error) {
        throw toServiceError(error)
      }
    },

    async generateApplication(source, options) {
      try {
        throwIfAborted(options?.signal)
        await ctx.wait(options?.signal)
        ctx.failIfConfigured('html')
        const resolved = resolveSource(source)
        // Carga diferida: el módulo HTML y los blueprints son un chunk aparte (design 10.5, Req 19.5).
        const { blueprintForSource, generateApplicationHtml, HTML_GENERATOR_VERSION } = await import('@/domain/html/generateApplicationHtml')
        throwIfAborted(options?.signal)
        const blueprint = blueprintForSource(resolved.source)
        let generated: GeneratedHtml
        let demoUrl: string | undefined
        if (resolved.source.kind === 'template') {
          demoUrl = templateDemoUrl(resolved.source.templateId)
          const response = await fetch(demoUrl, { signal: options?.signal })
          if (!response.ok) throw { ...createServiceError(response.status === 404 ? 'NOT_FOUND' : 'NETWORK'), retryable: true }
          const html = await response.text()
          throwIfAborted(options?.signal)
          const document = new DOMParser().parseFromString(html, 'text/html')
          const views = document.querySelectorAll('section.view[data-title]')
          // Un fallback SPA puede devolver HTTP 200 sin contener el demo solicitado.
          if (document.title !== blueprint.title || !document.querySelector('body[data-app]') || views.length < 3) {
            throw { ...createServiceError('NOT_FOUND'), retryable: true }
          }
          generated = {
            html,
            name: blueprint.title,
            description: blueprint.description,
            viewNames: Array.from(views, (view) => view.getAttribute('data-title')!),
          }
        } else {
          generated = generateApplicationHtml(resolved.source)
        }
        const application: GeneratedApplication = {
          id: `app:${resolved.key}`,
          sourceKey: resolved.key,
          sourceKind: resolved.source.kind,
          name: generated.name,
          description: generated.description,
          viewNames: generated.viewNames,
          html: generated.html,
          ...(demoUrl ? { demoUrl } : {}),
          filename: `${slugify(generated.name)}.html`,
          sizeBytes: new TextEncoder().encode(generated.html).length,
          generatorVersion: demoUrl ? 'qsd-static' : HTML_GENERATOR_VERSION,
        }
        return application
      } catch (error) {
        throw toServiceError(error)
      }
    },

    async generateArchitecture(source, options) {
      try {
        throwIfAborted(options?.signal)
        await ctx.wait(options?.signal)
        ctx.failIfConfigured('architecture')
        const resolved = resolveSource(source)
        return generateArchitecture(resolved.source)
      } catch (error) {
        // Un `RangeError` del dominio nunca llega a la UI: es una entrada inválida.
        throw error instanceof RangeError ? createServiceError('VALIDATION') : toServiceError(error)
      }
    },
  }
}
