import { useFormatters } from '@/hooks/useFormatters'
import { useT } from '@/hooks/useT'
import type { CostComparison } from '@/types'
import { signedMoney } from './signedMoney'

/**
 * Tabla semántica para 768 px o más (Req 12.2, 12.3, 12.12). Los encabezados incluyen `USD`.
 * La primera columna es fija si el contenedor se desplaza horizontalmente (Req 12.16).
 */
export function CostTable({ cost }: { cost: CostComparison }) {
  const t = useT()
  const formatters = useFormatters()
  const [saoPaulo, virginia] = cost.regions
  const stickyCell = 'sticky left-0 z-10 text-left font-medium'
  return (
    <div className="overflow-x-auto rounded-xl border bg-card shadow-card" data-testid="cost-table-scroll">
      <table className="w-full min-w-[40rem] border-collapse text-sm">
        <caption className="p-3 text-left text-sm text-muted-foreground">{t('cost.tableCaption')}</caption>
        <thead className="bg-surface">
          <tr>
            <th scope="col" className={`${stickyCell} bg-surface px-4 py-3`}>
              {t('cost.columns.service')}
            </th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">
              {t('cost.columns.regionUsd', { region: saoPaulo.region.shortName })}
            </th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">
              {t('cost.columns.regionUsd', { region: virginia.region.shortName })}
            </th>
            <th scope="col" className="px-4 py-3 text-right font-semibold">
              {t('cost.columns.difference')}
            </th>
          </tr>
        </thead>
        <tbody>
          {cost.rows.map((row) => (
            <tr key={row.serviceId} data-service={row.serviceId} className="border-t">
              <th scope="row" className={`${stickyCell} bg-card px-4 py-3`}>
                <span className="block">{row.serviceName}</span>
                <span className="block text-xs font-normal text-muted-foreground">{t.message(row.basis)}</span>
              </th>
              <td className="px-4 py-3 text-right tabular-nums">{formatters.money(row.amountCents['sa-east-1'])}</td>
              <td className="px-4 py-3 text-right tabular-nums">{formatters.money(row.amountCents['us-east-1'])}</td>
              <td className="px-4 py-3 text-right tabular-nums">{signedMoney(formatters, row.differenceCents)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 bg-surface font-semibold">
            <th scope="row" className={`${stickyCell} bg-surface px-4 py-3`}>
              {t('cost.totalLabel')}
            </th>
            <td className="px-4 py-3 text-right tabular-nums">{formatters.money(saoPaulo.totalCents)}</td>
            <td className="px-4 py-3 text-right tabular-nums">{formatters.money(virginia.totalCents)}</td>
            <td className="px-4 py-3 text-right tabular-nums">{signedMoney(formatters, saoPaulo.totalCents - virginia.totalCents)}</td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
