import { Search, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useT } from '@/hooks/useT'
interface CatalogToolbarProps {
  search: string
  onSearchChange: (value: string) => void
  visibleCount: number
  totalCount: number
  hasActiveFilters: boolean
  onClear: () => void
}
/** Búsqueda, contador de resultados (región viva cortés) y limpieza de filtros (Req 4.6, 4.8, 4.9). */
export function CatalogToolbar({ search, onSearchChange, visibleCount, totalCount, hasActiveFilters, onClear }: CatalogToolbarProps) {
  const t = useT()
  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="catalog-search">{t('modernization.catalog.searchLabel')}</Label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            id="catalog-search"
            type="search"
            value={search}
            placeholder={t('modernization.catalog.searchPlaceholder')}
            onChange={(event) => onSearchChange(event.target.value)}
            className="pl-9"
            autoComplete="off"
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status" aria-live="polite" className="text-sm font-medium text-muted-foreground">
          {t('modernization.catalog.count', { visible: visibleCount, count: totalCount })}
        </p>
        {hasActiveFilters ? (
          <Button type="button" variant="ghost" onClick={onClear}>
            <X aria-hidden="true" />
            {t('modernization.catalog.clearFilters')}
          </Button>
        ) : null}
      </div>
    </div>
  )
}
