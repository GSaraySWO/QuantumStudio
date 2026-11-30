import { useFormatters } from '@/hooks/useFormatters'
import { useT } from '@/hooks/useT'
import type { CostComparison } from '@/types'
import { RegionName } from './RegionName'

/** Totales estimados y región chilena aún sin precios disponibles. */
export function CostSummaryBanner({ cost }: { cost: CostComparison }) {
  const t = useT()
  const formatters = useFormatters()
  return (
    <section aria-labelledby="cost-summary-title" className="space-y-3">
      <h3 id="cost-summary-title" className="text-base font-semibold">
        {t('cost.summaryTitle')}
      </h3>
      <ul className="grid gap-3 md:grid-cols-2">
        {cost.regions.map((estimate) => {
          const comingSoon = estimate.region.id === 'sa-east-1'
          return (
            <li
              key={estimate.region.id}
              data-region={estimate.region.id}
              className="space-y-2 rounded-xl border bg-card p-4 shadow-card"
            >
              <p className="font-semibold">
                <RegionName region={estimate.region} />
              </p>
              {comingSoon ? (
                <p className="text-sm text-muted-foreground">{t('cost.comingSoon')}</p>
              ) : (
                <>
                  <p className="text-sm text-muted-foreground">{t('cost.totalLabel')}</p>
                  <p className="text-2xl font-semibold tabular-nums">{formatters.moneyWithCode(estimate.totalCents)}</p>
                </>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
