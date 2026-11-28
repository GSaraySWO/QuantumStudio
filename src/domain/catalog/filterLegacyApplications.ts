/** Filtrado del catálogo de aplicaciones heredadas (design 11, 19.9, Req 4.6 a 4.8, 4.10, edge cases 1 y 2). */
import type { CatalogFilters, LegacyApplication } from '@/types'
import { technologyLabels } from './technologies'
/** Filtros vacíos: devuelven el catálogo completo (Req 4.8). */
export const EMPTY_CATALOG_FILTERS: CatalogFilters = {
  search: '',
  technology: null,
  complexity: null,
  criticality: null,
}
/**
 * Texto de búsqueda de una aplicación. La presentación pasa el de su `CatalogSearchStrategy` (nombre, descripción
 * y tecnología en el idioma activo, design 19.9). Sin estrategia, solo se buscan los datos técnicos.
 */
export type SearchTextOf = (app: LegacyApplication) => string
const technicalSearchText: SearchTextOf = (app) => technologyLabels[app.technology]
/**
 * Devuelve las aplicaciones que cumplen la búsqueda y todos los filtros seleccionados (AND).
 * Una búsqueda vacía o de solo espacios no restringe. Conserva el orden y no modifica la entrada.
 * `includes` sobre texto en minúsculas: sin RegExp, los metacaracteres son literales.
 */
export function filterLegacyApplications(
  apps: readonly LegacyApplication[],
  filters: CatalogFilters,
  searchTextOf: SearchTextOf = technicalSearchText,
): LegacyApplication[] {
  const needle = filters.search.trim().toLowerCase()
  return apps.filter(
    (app) =>
      (needle === '' || searchTextOf(app).toLowerCase().includes(needle)) &&
      (filters.technology === null || app.technology === filters.technology) &&
      (filters.complexity === null || app.complexity === filters.complexity) &&
      (filters.criticality === null || app.criticality === filters.criticality),
  )
}
