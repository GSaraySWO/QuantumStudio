import { CheckCircle2 } from 'lucide-react'
import { LabeledValue } from '@/components/common/LabeledValue'
import { Badge } from '@/components/ui/badge'
import { technologyLabels } from '@/domain/catalog/technologies'
import { useT } from '@/hooks/useT'
import type { AssessmentStatus, LegacyApplication } from '@/types'

interface ReportSummaryProps {
  application: LegacyApplication
  status: AssessmentStatus
}

/** Datos de la aplicación evaluada y estado de la evaluación (Req 6.1, 6.2). */
export function ReportSummary({ application, status }: ReportSummaryProps) {
  const t = useT()
  return (
    <section aria-labelledby="report-summary-title" className="space-y-4 rounded-xl border bg-card p-4 shadow-card md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="report-summary-title" className="text-lg font-semibold">
          {t('modernization.report.summaryTitle')}
        </h2>
        <Badge variant="success" className="gap-1">
          <CheckCircle2 className="size-3.5" aria-hidden="true" />
          <span className="sr-only">{t('modernization.report.status')}: </span>
          {t(`modernization.report.statusValue.${status}`)}
        </Badge>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <LabeledValue label={t('modernization.report.fields.name')} value={t(application.nameKey)} />
        <LabeledValue label={t('modernization.report.fields.technology')} value={technologyLabels[application.technology]} />
        <LabeledValue label={t('modernization.report.fields.version')} value={application.version} />
        <LabeledValue label={t('modernization.report.fields.age')} value={t('modernization.catalog.ageYears', { count: application.ageYears })} />
        <LabeledValue label={t('modernization.report.fields.complexity')} value={t(`modernization.complexity.${application.complexity}`)} />
        <LabeledValue label={t('modernization.report.fields.criticality')} value={t(`modernization.criticality.${application.criticality}`)} />
        <LabeledValue label={t('modernization.report.fields.description')} value={t(application.descriptionKey)} className="sm:col-span-2 lg:col-span-3" />
      </div>
    </section>
  )
}
