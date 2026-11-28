/** Textos derivados de la arquitectura, resueltos en el idioma activo (design 20.1). Solo presentación. */
import type { TFunction } from '@/i18n/translator'
import type { ArchitectureDefinition } from '@/types'

/** Alternativa de texto del diagrama: introducción, servicios y relaciones en orden (Req 11.14). */
export function architectureTextAlternative(t: TFunction, architecture: ArchitectureDefinition): string {
  const { intro, services, connections } = architecture.textDescription
  return [
    t.message(intro),
    t('architecture.textServices', { services: services.join(', ') }),
    t('architecture.textConnections', { connections: connections.map((connection) => t.message(connection)).join('; ') }),
  ].join(' ')
}

/** Título accesible del diagrama, con el nombre de la aplicación en el idioma activo. */
export function architectureDiagramTitle(t: TFunction, architecture: ArchitectureDefinition): string {
  return t('architecture.diagramTitle', { name: architecture.applicationName })
}
