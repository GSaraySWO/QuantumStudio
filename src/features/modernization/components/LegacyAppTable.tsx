import { technologyLabels } from '@/domain/catalog/technologies'
import { useT } from '@/hooks/useT'
import type { MessageKey } from '@/i18n/keys'
import type { LegacyApplication } from '@/types'
import { cn } from '@/utils/cn'
import { TruncatedText } from '@/components/common/TruncatedText'
interface LegacyAppTableProps {
  applications: readonly LegacyApplication[]
  selectedId: string | null
  onSelect: (application: LegacyApplication) => void
}
const COLUMN_KEYS: readonly MessageKey[] = [
  'modernization.catalog.columns.select',
  'modernization.catalog.columns.name',
  'modernization.catalog.columns.description',
  'modernization.catalog.columns.technology',
  'modernization.catalog.columns.version',
  'modernization.catalog.columns.age',
  'modernization.catalog.columns.complexity',
  'modernization.catalog.columns.criticality',
]
/** Tabla semántica con selección por radio nativo para pantallas desde 1024 px (design 8.2). */
export function LegacyAppTable({ applications, selectedId, onSelect }: LegacyAppTableProps) {
  const t = useT()
  return (
    <div className="overflow-x-auto rounded-xl border bg-card shadow-card">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">{t('modernization.catalog.listLabel')}</caption>
        <thead className="border-b bg-surface text-muted-foreground">
          <tr>
            {COLUMN_KEYS.map((key) => (
              <th key={key} scope="col" className="px-3 py-3 font-medium">
                {t(key)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {applications.map((app) => {
            const selected = app.id === selectedId
            const nameId = `legacy-name-${app.id}`
            return (
              <tr key={app.id} className={cn('border-b last:border-0 hover:bg-surface', selected && 'bg-primary-soft')}>
                <td className="px-3 py-3">
                  <input
                    type="radio"
                    name="legacy-application"
                    value={app.id}
                    checked={selected}
                    onChange={() => onSelect(app)}
                    aria-labelledby={nameId}
                    className="size-5 accent-primary"
                  />
                </td>
                <th scope="row" id={nameId} className="max-w-56 px-3 py-3 font-semibold text-foreground">
                  <TruncatedText text={t(app.nameKey)} />
                </th>
                <td className="max-w-72 px-3 py-3 text-muted-foreground">
                  <TruncatedText text={t(app.descriptionKey)} />
                </td>
                <td className="px-3 py-3">{technologyLabels[app.technology]}</td>
                <td className="px-3 py-3 tabular-nums">{app.version}</td>
                <td className="whitespace-nowrap px-3 py-3">{t('modernization.catalog.ageYears', { count: app.ageYears })}</td>
                <td className="px-3 py-3">{t(`modernization.complexity.${app.complexity}`)}</td>
                <td className="px-3 py-3">{t(`modernization.criticality.${app.criticality}`)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
