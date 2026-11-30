import { ExternalLink, FileText } from 'lucide-react'
import { StatePanel } from '@/components/common/StatePanel'
import { Button } from '@/components/ui/button'
import { useT } from '@/hooks/useT'
import { useSampleReport } from '../hooks/useSampleReport'
import type { ReportContentProps } from './reportContentProps'

export function ReportPlaceholder({ application }: ReportContentProps) {
  const t = useT()
  const report = useSampleReport(application.technology)
  return (
    <section aria-labelledby="report-placeholder-title" className="space-y-4 rounded-xl border-2 border-dashed border-muted-foreground/40 bg-surface p-4 md:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex items-start gap-3">
          <FileText className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
          <div className="space-y-1">
            <h2 id="report-placeholder-title" className="text-lg font-semibold">
              {t('modernization.report.placeholderTitle')}
            </h2>
            <p className="text-sm text-muted-foreground">{t('modernization.report.placeholderNote')}</p>
          </div>
        </div>
        {report.status === 'success' && report.data ? (
          <Button asChild variant="outline" className="shrink-0">
            <a href={report.data} target="_blank" rel="noopener noreferrer">
              <ExternalLink aria-hidden="true" />
              {t('modernization.report.openFullscreen')}
            </a>
          </Button>
        ) : null}
      </div>
      {report.status === 'success' && report.data ? (
        <iframe
          src={report.data}
          title={t('modernization.report.previewTitle', { name: { key: application.nameKey } })}
          className="h-[36rem] w-full scroll-mt-20 rounded-lg border bg-white md:h-[48rem]"
        />
      ) : report.status === 'error' && report.error ? (
        <StatePanel kind="error" title={t('modernization.report.sampleErrorTitle')} description={t.error(report.error)} onRetry={report.reload} />
      ) : (
        <StatePanel kind="loading" title={t('modernization.report.sampleLoading')} />
      )}
    </section>
  )
}
