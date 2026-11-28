import { useState } from 'react'
import { SlidersHorizontal } from 'lucide-react'
import { SelectField, type SelectOption } from '@/components/form/SelectField'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { technologyLabels } from '@/domain/catalog/technologies'
import { useBreakpoint } from '@/hooks/useBreakpoint'
import { useT } from '@/hooks/useT'
import type { TFunction } from '@/i18n/translator'
import type { BusinessCriticality, CatalogFilters as Filters, Complexity, LegacyTechnology } from '@/types'
const ALL = 'all'
const COMPLEXITIES: readonly Complexity[] = ['low', 'medium', 'high', 'very-high']
const CRITICALITIES: readonly BusinessCriticality[] = ['low', 'medium', 'high', 'mission-critical']
function options(t: TFunction, entries: readonly { value: string; label: string }[]): SelectOption[] {
  return [{ value: ALL, label: t('modernization.catalog.all') }, ...entries]
}
export const countActiveFilters = (filters: Filters): number =>
  [filters.technology, filters.complexity, filters.criticality].filter((value) => value !== null).length
interface CatalogFiltersProps {
  filters: Filters
  onChange: (filters: Partial<Filters>) => void
}
function FilterFields({ filters, onChange }: CatalogFiltersProps) {
  const t = useT()
  const technologyOptions = options(
    t,
    (Object.keys(technologyLabels) as LegacyTechnology[]).map((value) => ({ value, label: technologyLabels[value] })),
  )
  const complexityOptions = options(t, COMPLEXITIES.map((value) => ({ value, label: t(`modernization.complexity.${value}`) })))
  const criticalityOptions = options(t, CRITICALITIES.map((value) => ({ value, label: t(`modernization.criticality.${value}`) })))
  return (
    <>
      <SelectField
        label={t('modernization.catalog.technology')}
        options={technologyOptions}
        value={filters.technology ?? ALL}
        onValueChange={(value) => onChange({ technology: value === ALL ? null : (value as LegacyTechnology) })}
      />
      <SelectField
        label={t('modernization.catalog.complexity')}
        options={complexityOptions}
        value={filters.complexity ?? ALL}
        onValueChange={(value) => onChange({ complexity: value === ALL ? null : (value as Complexity) })}
      />
      <SelectField
        label={t('modernization.catalog.criticality')}
        options={criticalityOptions}
        value={filters.criticality ?? ALL}
        onValueChange={(value) => onChange({ criticality: value === ALL ? null : (value as BusinessCriticality) })}
      />
    </>
  )
}
/**
 * Filtros por tecnología, complejidad y criticidad (Req 4.7). Desde 768 px se muestran en línea; por debajo
 * se abren en un panel lateral con el número de filtros activos en el botón.
 */
export function CatalogFilters({ filters, onChange }: CatalogFiltersProps) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const inline = useBreakpoint() !== 'mobile'
  const active = countActiveFilters(filters)
  if (inline) {
    return (
      <div className="grid gap-3 md:grid-cols-3" role="group" aria-label={t('modernization.catalog.filtersTitle')}>
        <FilterFields filters={filters} onChange={onChange} />
      </div>
    )
  }
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button type="button" variant="outline" className="w-full justify-center">
          <SlidersHorizontal aria-hidden="true" />
          {t('modernization.catalog.filtersButton')}
          {active > 0 ? (
            <Badge variant="info" aria-label={t('modernization.catalog.filtersButtonCount', { count: active })}>
              {active}
            </Badge>
          ) : null}
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{t('modernization.catalog.filtersTitle')}</SheetTitle>
          <SheetDescription>{t('modernization.catalog.filtersDescription')}</SheetDescription>
        </SheetHeader>
        <div className="mt-6 space-y-4">
          <FilterFields filters={filters} onChange={onChange} />
          <Button type="button" className="w-full" onClick={() => setOpen(false)}>
            {t('modernization.catalog.apply')}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
