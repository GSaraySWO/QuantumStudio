import { LabeledValue } from '@/components/common/LabeledValue'
import { useFormatters } from '@/hooks/useFormatters'
import { useT } from '@/hooks/useT'
import type { UsageProfile } from '@/types'

const NUMERIC_FIELDS = ['monthlyActiveUsers', 'monthlyApiRequests', 'storageGb', 'dataTransferOutGb', 'databaseStorageGb', 'monthlyAiRequests'] as const

/** Perfil de uso supuesto, de solo lectura (Req 12.15, decisión D8). */
export function UsageProfileSummary({ usageProfile }: { usageProfile: UsageProfile }) {
  const t = useT()
  const formatters = useFormatters()
  return (
    <section aria-labelledby="usage-profile-title" className="space-y-3 rounded-xl border bg-card p-4 shadow-card">
      <div className="space-y-1">
        <h3 id="usage-profile-title" className="text-base font-semibold">
          {t('cost.usageProfileTitle')}
        </h3>
        <p className="text-sm text-muted-foreground">{t('cost.usageProfileDescription')}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <LabeledValue label={t('cost.usageLabels.tier')} value={t(`cost.tiers.${usageProfile.tier}`)} />
        {NUMERIC_FIELDS.map((field) => (
          <LabeledValue key={field} label={t(`cost.usageLabels.${field}`)} value={formatters.integer(usageProfile[field])} />
        ))}
      </div>
    </section>
  )
}
