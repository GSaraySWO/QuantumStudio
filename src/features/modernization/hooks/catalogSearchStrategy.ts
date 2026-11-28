/**
 * Estrategia de búsqueda del catálogo (design 19.9, A22 pendiente). Punto de aislamiento único: la estrategia por
 * defecto busca en el texto que se muestra en el idioma activo; una alternativa (por ejemplo, indexar los tres
 * idiomas) se puede sustituir aquí sin cambiar `filterLegacyApplications`.
 */
import { technologyLabels } from '@/domain/catalog/technologies'
import type { SearchTextOf } from '@/domain/catalog/filterLegacyApplications'
import type { TFunction } from '@/i18n/translator'

export interface CatalogSearchStrategy {
  /** Construye la función que devuelve el texto de búsqueda de cada aplicación. */
  createSearchText(t: TFunction): SearchTextOf
}

/** Nombre, descripción y tecnología tal como se muestran en el idioma activo (Req 24.22). */
export const activeLocaleSearchStrategy: CatalogSearchStrategy = {
  createSearchText: (t) => (app) => [t(app.nameKey), t(app.descriptionKey), technologyLabels[app.technology]].join('\n'),
}

/** Estrategia vigente. Cambiarla es la única modificación necesaria si se resuelve A22 de otra forma. */
export const catalogSearchStrategy: CatalogSearchStrategy = activeLocaleSearchStrategy
