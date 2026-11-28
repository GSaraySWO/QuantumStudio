/** Validación de la fuente de una aplicación para los servicios mock (reutiliza las reglas de la fase 5). */
import { sourceKey } from '@/domain/source/sourceKey'
import { validateCustomRequirements } from '@/domain/validation'
import { applicationTemplates, templateIds } from '@/mocks/data/templates'
import type { ApplicationSource, DisplayText } from '@/types'
import { createServiceError } from './infra/errors'

export interface ResolvedSource {
  source: ApplicationSource
  key: string
  /** Nombre que se muestra: referencia al de la plantilla o el texto escrito en los requisitos. */
  name: DisplayText
}

/**
 * Lanza `VALIDATION` si el origen no es válido y `NOT_FOUND` si la plantilla no existe.
 * Se vuelve a validar aquí porque un servicio real también validaría lo que recibe.
 */
export function resolveSource(source: ApplicationSource | null | undefined): ResolvedSource {
  if (!source || typeof source !== 'object') throw createServiceError('VALIDATION')
  if (source.kind === 'template') {
    const template = applicationTemplates.find((t) => t.id === source.templateId)
    if (!template || !templateIds.includes(source.templateId)) throw createServiceError('NOT_FOUND')
    return { source, key: sourceKey(source), name: { key: template.nameKey } }
  }
  if (source.kind === 'custom' && source.requirements && typeof source.requirements === 'object') {
    const requirements = source.requirements
    const validation = validateCustomRequirements({ ...requirements, domainOther: requirements.domainOther ?? '' })
    if (!validation.valid) throw createServiceError('VALIDATION')
    return { source, key: sourceKey(source), name: requirements.name }
  }
  throw createServiceError('VALIDATION')
}
