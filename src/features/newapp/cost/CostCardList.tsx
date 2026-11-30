import type { ReactNode } from 'react'
import { useFormatters } from '@/hooks/useFormatters'
import { useT } from '@/hooks/useT'
import type { CostComparison } from '@/types'

function Line({ label, value, strong = false }: { label: ReactNode; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="min-w-0 text-sm text-muted-foreground">{label}</dt>
      <dd className={`shrink-0 text-right tabular-nums ${strong ? 'font-semibold' : ''}`}>{value}</dd>
    </div>
  )
}

/** Tarjetas para menos de 768 px: sin desplazamiento horizontal y con el nombre del servicio siempre visible (Req 12.16). */
export function CostCardList({ cost }: { cost: CostComparison }) {
  const t = useT()
  const formatters = useFormatters()
  const virginia = cost.regions.find((region) => region.region.id === 'us-east-1')
  if (!virginia) throw new Error('No se encontró la estimación de costos de N. Virginia')
  return (
    <ul aria-label={t('cost.cardsLabel')} className="space-y-3">
      {cost.rows.map((row) => (
        <li key={row.serviceId} data-service={row.serviceId} className="space-y-2 rounded-xl border bg-card p-4 shadow-card">
          <p className="font-semibold">{row.serviceName}</p>
          <p className="text-xs text-muted-foreground">{t.message(row.basis)}</p>
          <dl className="space-y-1">
            <Line label={virginia.region.displayName} value={formatters.moneyWithCode(row.amountCents['us-east-1'])} />
          </dl>
        </li>
      ))}
      <li data-total className="space-y-2 rounded-xl border-2 bg-surface p-4">
        <p className="font-semibold">{t('cost.totalLabel')}</p>
        <dl className="space-y-1">
          <Line label={virginia.region.displayName} value={formatters.moneyWithCode(virginia.totalCents)} strong />
        </dl>
      </li>
    </ul>
  )
}
