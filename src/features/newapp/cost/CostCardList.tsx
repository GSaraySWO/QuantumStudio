import type { ReactNode } from 'react'
import { useFormatters } from '@/hooks/useFormatters'
import { useT } from '@/hooks/useT'
import type { CostComparison } from '@/types'
import { RegionName } from './RegionName'
import { signedMoney } from './signedMoney'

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
  const [saoPaulo, virginia] = cost.regions
  const withCode = (text: string) => `${text}\u00A0USD`
  return (
    <ul aria-label={t('cost.cardsLabel')} className="space-y-3">
      {cost.rows.map((row) => (
        <li key={row.serviceId} data-service={row.serviceId} className="space-y-2 rounded-xl border bg-card p-4 shadow-card">
          <p className="font-semibold">{row.serviceName}</p>
          <p className="text-xs text-muted-foreground">{t.message(row.basis)}</p>
          <dl className="space-y-1">
            <Line label={<RegionName region={saoPaulo.region} />} value={formatters.moneyWithCode(row.amountCents['sa-east-1'])} />
            <Line label={<RegionName region={virginia.region} />} value={formatters.moneyWithCode(row.amountCents['us-east-1'])} />
            <Line label={t('cost.differenceRowLabel')} value={withCode(signedMoney(formatters, row.differenceCents))} strong />
          </dl>
        </li>
      ))}
      <li data-total className="space-y-2 rounded-xl border-2 bg-surface p-4">
        <p className="font-semibold">{t('cost.totalLabel')}</p>
        <dl className="space-y-1">
          <Line label={<RegionName region={saoPaulo.region} />} value={formatters.moneyWithCode(saoPaulo.totalCents)} strong />
          <Line label={<RegionName region={virginia.region} />} value={formatters.moneyWithCode(virginia.totalCents)} strong />
          <Line label={t('cost.differenceRowLabel')} value={withCode(signedMoney(formatters, saoPaulo.totalCents - virginia.totalCents))} strong />
        </dl>
      </li>
    </ul>
  )
}
