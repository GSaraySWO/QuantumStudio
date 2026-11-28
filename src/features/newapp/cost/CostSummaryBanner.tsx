import { Check, Scale } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { useFormatters } from '@/hooks/useFormatters'
import { useT } from '@/hooks/useT'
import type { AwsRegionId, CostComparison } from '@/types'
import { RegionName } from './RegionName'

/** Decimales del porcentaje de diferencia: el mismo en todos los idiomas (Req 26.5). */
const DIFFERENCE_FRACTION_DIGITS = 1

/** Totales por región, diferencia en USD y porcentaje, y la región más económica con etiqueta de texto (Req 12.4, 12.5, 12.17). */
export function CostSummaryBanner({ cost }: { cost: CostComparison }) {
  const t = useT()
  const formatters = useFormatters()
  const equal = cost.cheaperRegion === null
  return (
    <section aria-labelledby="cost-summary-title" className="space-y-3">
      <h3 id="cost-summary-title" className="text-base font-semibold">
        {t('cost.summaryTitle')}
      </h3>
      <ul className="grid gap-3 md:grid-cols-2">
        {cost.regions.map((estimate) => {
          const id: AwsRegionId = estimate.region.id
          const highlighted = cost.cheaperRegion === id
          return (
            <li
              key={id}
              data-region={id}
              data-cheaper={highlighted ? 'true' : undefined}
              className={`space-y-2 rounded-xl border p-4 shadow-card ${highlighted ? 'border-success/60 bg-success-soft' : 'bg-card'}`}
            >
              <p className="font-semibold">
                <RegionName region={estimate.region} />
              </p>
              <p className="text-sm text-muted-foreground">{t('cost.totalLabel')}</p>
              <p className="text-2xl font-semibold tabular-nums">{formatters.moneyWithCode(estimate.totalCents)}</p>
              {highlighted ? (
                <Badge variant="success" className="gap-1">
                  <Check className="size-3.5" aria-hidden="true" />
                  {t('cost.cheaperBadge')}
                </Badge>
              ) : null}
            </li>
          )
        })}
      </ul>
      {equal ? (
        <p role="status" className="flex items-center gap-2 rounded-lg border bg-surface p-3 text-sm font-medium">
          <Scale className="size-4 shrink-0" aria-hidden="true" />
          {t('cost.equalCost')}
        </p>
      ) : (
        <p className="text-sm">
          <span className="text-muted-foreground">{t('cost.differenceLabel')}: </span>
          <span className="font-semibold tabular-nums">
            {t('cost.differenceValue', {
              amount: formatters.moneyWithCode(cost.totalDifferenceCents),
              percent: formatters.percent(cost.totalDifferencePercent, { fractionDigits: DIFFERENCE_FRACTION_DIGITS }),
            })}
          </span>
        </p>
      )}
    </section>
  )
}
