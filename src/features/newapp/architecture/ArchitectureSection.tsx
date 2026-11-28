import { CardSkeleton } from '@/components/common/Skeletons'
import { DisclaimerBanner } from '@/components/common/DisclaimerBanner'
import { StatePanel } from '@/components/common/StatePanel'
import { Section } from '@/components/layout/Section'
import { useT } from '@/hooks/useT'
import type { ArchitectureDefinition, ServiceError } from '@/types'
import { ArchitectureDiagram } from './ArchitectureDiagram'
import { ConnectionList } from './ConnectionList'
import { DiagramLegend } from './DiagramLegend'
import { ServiceList } from './ServiceList'


interface ArchitectureSectionProps {
  architecture?: ArchitectureDefinition | null
  loading?: boolean
  error?: ServiceError | null
  onRetry?: () => void
}

/** Sección de arquitectura propuesta con estados de carga, error con reintento y vacío (Req 11, 17.1, 17.2). */
export function ArchitectureSection({ architecture, loading = false, error = null, onRetry }: ArchitectureSectionProps) {
  const t = useT()
  let body
  if (loading) {
    body = <CardSkeleton cards={2} label={t('architecture.loading')} />
  } else if (error) {
    body = (
      <StatePanel
        kind="error"
        title={t('architecture.errorTitle')}
        description={t.error(error)}
        onRetry={error.retryable ? onRetry : undefined}
      />
    )
  } else if (!architecture) {
    body = <StatePanel kind="empty" title={t('architecture.empty')} />
  } else {
    body = (
      <>
        <DisclaimerBanner>{t('architecture.disclaimer')}</DisclaimerBanner>
        <ArchitectureDiagram architecture={architecture} />
        <DiagramLegend kinds={[...new Set(architecture.connections.map((c) => c.kind))]} />
        <ServiceList architecture={architecture} />
        <ConnectionList architecture={architecture} />
        <section aria-labelledby="rationale-title" className="space-y-2">
          <h3 id="rationale-title" className="text-base font-semibold">
            {t('architecture.rationaleTitle')}
          </h3>
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {architecture.rationale.map((line) => (
              <li key={line.key}>{t.message(line)}</li>
            ))}
          </ul>
        </section>
      </>
    )
  }
  return (
    <Section title={t('architecture.title')} description={t('architecture.description')}>
      {body}
    </Section>
  )
}
