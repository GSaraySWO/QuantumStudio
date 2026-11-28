import { useCallback, useMemo } from 'react'
import { useServices } from '@/app/providers'
import { useAsyncResource } from '@/hooks/useAsyncResource'
import { useT } from '@/hooks/useT'
import { selectFilteredApplications, selectIsSelectedHidden, useModernizationDispatch, useModernizationState } from '@/state'
import type { CatalogFilters, LegacyApplication, ServiceError } from '@/types'
import { catalogSearchStrategy, type CatalogSearchStrategy } from './catalogSearchStrategy'
export interface LegacyCatalog {
  status: 'loading' | 'success' | 'error' | 'idle'
  error: ServiceError | null
  reload: () => void
  apps: readonly LegacyApplication[]
  visibleApps: readonly LegacyApplication[]
  filters: CatalogFilters
  setFilters: (filters: Partial<CatalogFilters>) => void
  clearFilters: () => void
  selected: LegacyApplication | null
  select: (application: LegacyApplication) => void
  /** La selección existe pero los filtros actuales no la muestran (Req 4.18). */
  selectedHidden: boolean
}
/**
 * Carga el catálogo mediante el servicio y combina el resultado con los filtros y la selección del estado.
 * El texto de búsqueda sale de la estrategia (design 19.9); filtros y selección son ids, así que siguen siendo
 * válidos al cambiar de idioma. El orden del catálogo es el del servicio.
 */
export function useLegacyCatalog(strategy: CatalogSearchStrategy = catalogSearchStrategy): LegacyCatalog {
  const { modernization } = useServices()
  const t = useT()
  const load = useCallback((options: { signal?: AbortSignal }) => modernization.listLegacyApplications(options), [modernization])
  const resource = useAsyncResource(load)
  const state = useModernizationState()
  const dispatch = useModernizationDispatch()
  const searchTextOf = useMemo(() => strategy.createSearchText(t), [strategy, t])
  const apps = useMemo(() => resource.data ?? [], [resource.data])
  const visibleApps = useMemo(() => selectFilteredApplications(apps, state, searchTextOf), [apps, state, searchTextOf])
  const selectedHidden = useMemo(
    () => resource.status === 'success' && selectIsSelectedHidden(apps, state, searchTextOf),
    [apps, state, resource.status, searchTextOf],
  )
  return {
    status: resource.status,
    error: resource.error,
    reload: resource.reload,
    apps,
    visibleApps,
    filters: state.filters,
    setFilters: (filters) => dispatch({ type: 'SET_FILTERS', filters }),
    clearFilters: () => dispatch({ type: 'CLEAR_FILTERS' }),
    selected: state.selectedApplication,
    select: (application) => dispatch({ type: 'SELECT_APPLICATION', application }),
    selectedHidden,
  }
}
