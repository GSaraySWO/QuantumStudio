import { CardSkeleton, TableSkeleton } from '@/components/common/Skeletons'
import { StatePanel } from '@/components/common/StatePanel'
import { Section } from '@/components/layout/Section'
import { useT } from '@/hooks/useT'
import { useBreakpoint } from '@/hooks/useBreakpoint'
import type { CostComparison, ServiceError } from '@/types'
import { CostCardList } from './CostCardList'
import { CostSummaryBanner } from './CostSummaryBanner'
import { CostTable } from './CostTable'
import { RegionNotice } from './RegionNotice'
import { UsageProfileSummary } from './UsageProfileSummary'


interface CostComparisonSectionProps {
  cost?: CostComparison | null
  loading?: boolean
  error?: ServiceError | null
  onRetry?: () => void
}

function CostBody({ cost }: { cost: CostComparison }) {
  const t = useT()
  const breakpoint = useBreakpoint()
  return (
    <>
      <RegionNotice />
      <UsageProfileSummary usageProfile={cost.usageProfile} />
      <CostSummaryBanner cost={cost} />
      {breakpoint === 'mobile' ? <CostCardList cost={cost} /> : <CostTable cost={cost} />}
      <section aria-labelledby="cost-assumptions-title" className="space-y-2">
        <h3 id="cost-assumptions-title" className="text-base font-semibold">
          {t('cost.assumptionsTitle')}
        </h3>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {cost.metadata.assumptions.map((line) => (
            <li key={line.key}>{t.message(line)}</li>
          ))}
        </ul>
      </section>
    </>
  )
}

/**
 * Comparación de costos con estados de carga, error con reintento y vacío (Req 12, 17.1, 17.2).
 * Los avisos de región y precios permanecen visibles también cuando falla la carga.
 */
export function CostComparisonSection({ cost, loading = false, error = null, onRetry }: CostComparisonSectionProps) {
  const t = useT()
  let body
  if (loading) {
    body = (
      <>
        <RegionNotice />
        <CardSkeleton cards={2} label={t('cost.loading')} />
        <TableSkeleton rows={5} columns={4} label={t('cost.loading')} />
      </>
    )
  } else if (error) {
    body = (
      <>
        <RegionNotice />
        <StatePanel kind="error" title={t('cost.errorTitle')} description={t.error(error)} onRetry={error.retryable ? onRetry : undefined} />
      </>
    )
  } else if (!cost) {
    body = (
      <>
        <RegionNotice />
        <StatePanel kind="empty" title={t('cost.empty')} />
      </>
    )
  } else {
    body = <CostBody cost={cost} />
  }
  return (
    <Section title={t('cost.title')} description={t('cost.description')}>
      {body}
    </Section>
  )
}
