/**
 * Punto de entrada del módulo HTML (design 10, Req 10.3, 19.5). Solo debe cargarse con `import()`
 * dinámico: lo hace el servicio de generación (fase 9) para que sea un chunk aparte.
 */
import { templateBlueprints } from '@/mocks/data/blueprints'
import type { ApplicationSource } from '@/types'
import type { Blueprint } from './blueprint'
import { buildCustomBlueprint } from './buildCustomBlueprint'
import { buildDocument } from './buildDocument'

/** Versión del generador de HTML; se informa en GeneratedApplication.generatorVersion. */
export const HTML_GENERATOR_VERSION = '1.0.0'

export interface GeneratedHtml {
  html: string
  name: string
  description: string
  viewNames: string[]
}

export function blueprintForSource(source: ApplicationSource): Blueprint {
  return source.kind === 'template' ? templateBlueprints[source.templateId] : buildCustomBlueprint(source.requirements)
}

/** Genera el documento HTML y los metadatos de la fuente. Determinista. */
export function generateApplicationHtml(source: ApplicationSource): GeneratedHtml {
  const blueprint = blueprintForSource(source)
  return {
    html: buildDocument(blueprint),
    name: blueprint.title,
    description: blueprint.description,
    viewNames: blueprint.views.map((view) => view.label),
  }
}