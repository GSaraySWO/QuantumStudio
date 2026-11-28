import { TriangleAlert } from 'lucide-react'
import { TruncatedText } from '@/components/common/TruncatedText'
import { technologyLabels } from '@/domain/catalog/technologies'
import { useT } from '@/hooks/useT'
import type { LegacyApplication } from '@/types'

interface SelectedAppSummaryProps {
  application: LegacyApplication | null
  hidden: boolean
}

/** Resume la aplicación seleccionada y avisa cuando los filtros actuales la ocultan (Req 4.17, 4.18). */
export function SelectedAppSummary({ application, hidden }: SelectedAppSummaryProps) {
  const t = useT()
  return (
    <div className="space-y-1 rounded-xl border bg-card p-4 shadow-card" aria-label={t('modernization.catalog.selected')} role="group">
      <p className="text-sm text-muted-foreground">{t('modernization.catalog.selected')}</p>
      {application ? (
        <>
          <TruncatedText text={t(application.nameKey)} className="font-semibold text-foreground" />
          <p className="text-sm text-muted-foreground">{technologyLabels[application.technology]}</p>
        </>
      ) : (
        <p className="text-sm text-foreground">{t('modernization.catalog.noSelection')}</p>
      )}
      {hidden ? (
        <p role="status" className="flex items-start gap-2 text-sm font-medium text-warning">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {t('modernization.catalog.hiddenNotice')}
        </p>
      ) : null}
    </div>
  )
}
