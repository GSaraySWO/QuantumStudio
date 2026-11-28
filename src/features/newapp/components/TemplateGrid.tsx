import { CardSkeleton } from '@/components/common/Skeletons'
import { StatePanel } from '@/components/common/StatePanel'
import { useT } from '@/hooks/useT'
import type { TemplateId } from '@/types'
import { useTemplates } from '../hooks/useTemplates'
import { TemplateCard } from './TemplateCard'

interface TemplateGridProps {
  selectedId: TemplateId | null
  onSelect: (templateId: TemplateId) => void
}

/** Las ocho plantillas como grupo de opciones, con carga, error y reintento (Req 7.1 a 7.3). */
export function TemplateGrid({ selectedId, onSelect }: TemplateGridProps) {
  const templates = useTemplates()
  const t = useT()
  if (templates.status === 'error' && templates.error) {
    return (
      <StatePanel
        kind="error"
        title={t('newapp.source.templatesErrorTitle')}
        description={t.error(templates.error)}
        onRetry={templates.error.retryable ? templates.reload : undefined}
      />
    )
  }
  if (templates.status !== 'success' || !templates.data) return <CardSkeleton label={t('newapp.source.templatesLoading')} cards={8} className="lg:grid-cols-2" />
  return (
    <div role="radiogroup" aria-label={t('newapp.source.templatesLabel')} className="grid gap-3 md:grid-cols-2 md:gap-4">
      {templates.data.map((template) => (
        <TemplateCard key={template.id} template={template} selected={template.id === selectedId} onSelect={onSelect} />
      ))}
    </div>
  )
}
