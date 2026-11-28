import { useId } from 'react'
import { Badge } from '@/components/ui/badge'
import { technologyLabels } from '@/domain/catalog/technologies'
import { useT } from '@/hooks/useT'
import type { LegacyApplication } from '@/types'
import { cn } from '@/utils/cn'
import { TruncatedText } from '@/components/common/TruncatedText'
import { LabeledValue } from '@/components/common/LabeledValue'
interface LegacyAppCardProps {
  application: LegacyApplication
  selected: boolean
  onSelect: (application: LegacyApplication) => void
}
/** Tarjeta seleccionable (radio nativo) para pantallas por debajo de 1024 px. Muestra los siete campos (Req 4.2). */
export function LegacyAppCard({ application, selected, onSelect }: LegacyAppCardProps) {
  const t = useT()
  const uid = useId()
  const nameId = `${uid}-name`
  return (
    <label
      className={cn(
        'flex h-full min-h-11 cursor-pointer gap-3 rounded-xl border bg-card p-4 shadow-card transition-colors focus-within:ring-2 focus-within:ring-ring hover:border-primary',
        selected && 'border-primary bg-primary-soft',
      )}
    >
      <input
        type="radio"
        name="legacy-application"
        value={application.id}
        checked={selected}
        onChange={() => onSelect(application)}
        aria-labelledby={nameId}
        className="mt-1 size-5 shrink-0 accent-primary"
      />
      <span className="min-w-0 flex-1 space-y-3">
        <span id={nameId} className="block font-semibold text-foreground">
          <TruncatedText text={t(application.nameKey)} />
        </span>
        <TruncatedText text={t(application.descriptionKey)} className="text-sm text-muted-foreground" />
        <span className="flex flex-wrap gap-1.5">
          <Badge variant="info">{technologyLabels[application.technology]}</Badge>
          <Badge variant="outline">
            {t('modernization.catalog.columns.version')} {application.version}
          </Badge>
          <Badge variant="outline">{t('modernization.catalog.ageYears', { count: application.ageYears })}</Badge>
        </span>
        <span className="grid grid-cols-2 gap-3">
          <LabeledValue label={t('modernization.catalog.columns.complexity')} value={t(`modernization.complexity.${application.complexity}`)} />
          <LabeledValue label={t('modernization.catalog.columns.criticality')} value={t(`modernization.criticality.${application.criticality}`)} />
        </span>
      </span>
    </label>
  )
}
