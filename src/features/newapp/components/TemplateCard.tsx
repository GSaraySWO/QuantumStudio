import { IconByKey, isIconKey } from '@/components/common/IconByKey'
import { TruncatedText } from '@/components/common/TruncatedText'
import { useT } from '@/hooks/useT'
import type { ApplicationTemplate } from '@/types'
import { cn } from '@/utils/cn'

interface TemplateCardProps {
  template: ApplicationTemplate
  selected: boolean
  onSelect: (templateId: ApplicationTemplate['id']) => void
}

/** Tarjeta de plantilla con selección por radio nativo: teclado y lectores de pantalla funcionan sin código adicional. */
export function TemplateCard({ template, selected, onSelect }: TemplateCardProps) {
  const t = useT()
  const nameId = `template-name-${template.id}`
  return (
    <label
      className={cn(
        'flex h-full min-h-11 cursor-pointer gap-3 rounded-xl border bg-card p-4 shadow-card transition-colors focus-within:ring-2 focus-within:ring-ring hover:border-primary',
        selected && 'border-primary bg-primary-soft',
      )}
    >
      <input
        type="radio"
        name="application-template"
        value={template.id}
        checked={selected}
        onChange={() => onSelect(template.id)}
        aria-labelledby={nameId}
        className="mt-1 size-5 shrink-0 accent-primary"
      />
      <span className="flex min-w-0 flex-1 gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <IconByKey iconKey={isIconKey(template.iconKey) ? template.iconKey : 'application'} decorative />
        </span>
        <span className="min-w-0 space-y-1">
          <span id={nameId} className="block font-semibold text-foreground">{t(template.nameKey)}</span>
          <TruncatedText text={t(template.descriptionKey)} className="text-sm text-muted-foreground" />
        </span>
      </span>
    </label>
  )
}
