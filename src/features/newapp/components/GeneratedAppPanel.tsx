import { ExternalLink } from 'lucide-react'
import { ListSkeleton } from '@/components/common/Skeletons'
import { StatePanel } from '@/components/common/StatePanel'
import { Section } from '@/components/layout/Section'
import { Button } from '@/components/ui/button'
import { useFormatters } from '@/hooks/useFormatters'
import { useT } from '@/hooks/useT'
import type { GeneratedApplication, ServiceError } from '@/types'
import { AppPreview } from './AppPreview'

interface GeneratedAppPanelProps {
  app: GeneratedApplication | null
  loading: boolean
  error: ServiceError | null
  onRetry: () => void
}

function AppDetails({ app }: { app: GeneratedApplication }) {
  const t = useT()
  const formatters = useFormatters()
  const kilobytes = formatters.number(Math.round(app.sizeBytes / 102.4) / 10, { minFraction: 1, maxFraction: 1 })
  return (
    <div className="space-y-4 rounded-xl border bg-card p-4 shadow-card md:p-6">
      <div className="space-y-1">
        <h3 className="break-words text-lg font-semibold [overflow-wrap:anywhere]">{app.name}</h3>
        <p className="text-sm font-medium text-primary">{t(`newapp.result.sourceLine.${app.sourceKind}`, { name: app.name })}</p>
        <p className="break-words text-muted-foreground [overflow-wrap:anywhere]">{app.description}</p>
        <p className="text-sm text-muted-foreground">{t('newapp.result.size', { kb: kilobytes })}</p>
      </div>
      <section aria-labelledby="app-views-title" className="space-y-2">
        <h4 id="app-views-title" className="text-sm font-semibold">{t('newapp.result.views')}</h4>
        <ul className="flex flex-wrap gap-2">
          {app.viewNames.map((view) => (
            <li key={view} className="rounded-full border bg-surface px-3 py-1 text-sm">{view}</li>
          ))}
        </ul>
      </section>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button asChild variant="outline">
          <a href={app.demoUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink aria-hidden="true" />
            {t('newapp.result.open')}
          </a>
        </Button>
      </div>
      <AppPreview app={app} />
    </div>
  )
}

/** Sección "Aplicación generada" con carga, error y reintento propios (Req 10.1 a 10.3, 10.13, 10.19). */
export function GeneratedAppPanel({ app, loading, error, onRetry }: GeneratedAppPanelProps) {
  const t = useT()
  let body
  if (error) {
    body = (
      <StatePanel
        kind="error"
        title={t('newapp.result.appErrorTitle')}
        description={t.error(error)}
        onRetry={error.retryable ? onRetry : undefined}
      />
    )
  } else if (!loading && app && !app.demoUrl) {
    body = <StatePanel kind="error" title={t('newapp.result.appErrorTitle')} description={t.error({ code: 'NOT_FOUND' })} onRetry={onRetry} />
  } else if (loading || !app) {
    body = <ListSkeleton label={t('newapp.result.appLoading')} rows={3} />
  } else {
    body = <AppDetails app={app} />
  }
  return (
    <Section title={t('newapp.result.appTitle')} description={t('newapp.result.appDescription')}>
      {body}
    </Section>
  )
}

