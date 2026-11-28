import { StatePanel } from '@/components/common/StatePanel'
import { Button } from '@/components/ui/button'
import { useT } from '@/hooks/useT'
interface CompletionPanelProps {
  onContinue: () => void
  title?: string
  description?: string
  continueLabel?: string
}
/** Panel de finalización con la acción "Continuar". */
export function CompletionPanel({ onContinue, title, description, continueLabel }: CompletionPanelProps) {
  const t = useT()
  return (
    <StatePanel
      kind="success"
      title={title ?? t('workflow.simulation.completedTitle')}
      description={description}
      actions={
        <Button type="button" onClick={onContinue}>
          {continueLabel ?? t('common.actions.continue')}
        </Button>
      }
    />
  )
}
