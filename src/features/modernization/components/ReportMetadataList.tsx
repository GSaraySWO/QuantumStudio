import { LabeledValue } from '@/components/common/LabeledValue'
import { useFormatters } from '@/hooks/useFormatters'
import { useT } from '@/hooks/useT'
import type { ReportMetadata } from '@/types'

/** Metadatos del informe: identificadores, fecha local sin ambigüedad, duración y motor (Req 6.3, 6.10). */
export function ReportMetadataList({ metadata }: { metadata: ReportMetadata }) {
  const t = useT()
  const formatters = useFormatters()
  return (
    <section aria-labelledby="report-metadata-title" className="space-y-4 rounded-xl border bg-card p-4 shadow-card md:p-6">
      <h2 id="report-metadata-title" className="text-lg font-semibold">
        {t('modernization.report.metadataTitle')}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <LabeledValue label={t('modernization.report.fields.reportId')} value={metadata.reportId} />
        <LabeledValue label={t('modernization.report.fields.assessmentId')} value={metadata.assessmentId} />
        <LabeledValue label={t('modernization.report.fields.generatedAt')} value={formatters.dateTime(metadata.generatedAt)} />
        <LabeledValue label={t('modernization.report.fields.duration')} value={formatters.duration(metadata.durationMs)} />
        <LabeledValue label={t('modernization.report.fields.engine')} value={t(`modernization.report.engine.${metadata.engine}`)} />
      </div>
    </section>
  )
}
