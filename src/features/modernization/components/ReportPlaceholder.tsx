import { FileText } from 'lucide-react'
import { useT } from '@/hooks/useT'
import type { MessageKey } from '@/i18n/keys'
import type { ReportContentProps } from './reportContentProps'

/**
 * Marcador de posición del cuerpo del informe (Req 6.4, 6.5, 6.7). No genera contenido de evaluación:
 * se identifica de forma visible como contenido de ejemplo.
 */
const SECTION_KEYS: readonly MessageKey[] = [
  'modernization.report.placeholderSections.findings',
  'modernization.report.placeholderSections.debt',
  'modernization.report.placeholderSections.recommendations',
]
export function ReportPlaceholder({ application }: ReportContentProps) {
  const t = useT()
  return (
    <section aria-labelledby="report-placeholder-title" className="space-y-4 rounded-xl border-2 border-dashed border-muted-foreground/40 bg-surface p-4 md:p-6">
      <div className="flex items-start gap-3">
        <FileText className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <div className="space-y-1">
          <h2 id="report-placeholder-title" className="text-lg font-semibold">
            {t('modernization.report.placeholderTitle')}
          </h2>
          <p className="text-sm text-muted-foreground">{t('modernization.report.placeholderNote')}</p>
        </div>
      </div>
      <ul className="space-y-2 text-sm text-muted-foreground">
        {SECTION_KEYS.map((key) => (
          <li key={key} className="rounded-lg border border-dashed p-3">
            {t(key)}: <span>{t(application.nameKey)}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
