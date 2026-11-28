import { StatePanel } from '@/components/common/StatePanel'
import { CardSkeleton, TableSkeleton } from '@/components/common/Skeletons'
import { Button } from '@/components/ui/button'
import { useT } from '@/hooks/useT'
import { useBreakpoint } from '@/hooks/useBreakpoint'
import type { LegacyCatalog } from '../hooks/useLegacyCatalog'
import { CatalogFilters, countActiveFilters } from './CatalogFilters'
import { CatalogToolbar } from './CatalogToolbar'
import { LegacyAppCard } from './LegacyAppCard'
import { LegacyAppTable } from './LegacyAppTable'
import { SelectedAppSummary } from './SelectedAppSummary'

/** Catálogo completo: búsqueda, filtros, listado y selección, con sus estados de carga, vacío y error. */
export function LegacyCatalogView({ catalog }: { catalog: LegacyCatalog }) {
  const t = useT()
  const isDesktop = useBreakpoint() === 'desktop'
  const { filters } = catalog
  const hasActiveFilters = filters.search.trim() !== '' || countActiveFilters(filters) > 0

  if (catalog.status === 'error' && catalog.error) {
    return (
      <StatePanel
        kind="error"
        title={t('modernization.catalog.errorTitle')}
        description={t.error(catalog.error)}
        onRetry={catalog.error.retryable ? catalog.reload : undefined}
      />
    )
  }

  if (catalog.status !== 'success') {
    return isDesktop ? <TableSkeleton label={t('modernization.catalog.loading')} rows={8} columns={7} /> : <CardSkeleton label={t('modernization.catalog.loading')} cards={4} />
  }

  return (
    <div className="space-y-4 md:space-y-6">
      <CatalogToolbar
        search={filters.search}
        onSearchChange={(search) => catalog.setFilters({ search })}
        visibleCount={catalog.visibleApps.length}
        totalCount={catalog.apps.length}
        hasActiveFilters={hasActiveFilters}
        onClear={catalog.clearFilters}
      />
      <CatalogFilters filters={filters} onChange={catalog.setFilters} />
      <SelectedAppSummary application={catalog.selected} hidden={catalog.selectedHidden} />
      {catalog.visibleApps.length === 0 ? (
        <StatePanel
          kind="empty"
          title={t('modernization.catalog.emptyTitle')}
          description={t('modernization.catalog.emptyDescription')}
          actions={
            <Button type="button" variant="outline" onClick={catalog.clearFilters}>
              {t('modernization.catalog.clearFilters')}
            </Button>
          }
        />
      ) : isDesktop ? (
        <div role="radiogroup" aria-label={t('modernization.catalog.listLabel')}>
          <LegacyAppTable applications={catalog.visibleApps} selectedId={catalog.selected?.id ?? null} onSelect={catalog.select} />
        </div>
      ) : (
        <div role="radiogroup" aria-label={t('modernization.catalog.listLabel')} className="grid gap-3 md:grid-cols-2">
          {catalog.visibleApps.map((app) => (
            <LegacyAppCard key={app.id} application={app} selected={app.id === catalog.selected?.id} onSelect={catalog.select} />
          ))}
        </div>
      )}
    </div>
  )
}

