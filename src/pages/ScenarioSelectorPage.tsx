import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Rocket, RefreshCcw, type LucideIcon } from 'lucide-react'
import { SCENARIO_ENTRY } from '@/app/routes'
import { Hero } from '@/components/layout/Hero'
import { ScenarioCard, type ScenarioTone } from '@/components/layout/ScenarioCard'
import { Section } from '@/components/layout/Section'
import { useT } from '@/hooks/useT'
import type { MessageKey } from '@/i18n/keys'
import { readResetRequest } from '@/hooks/useWorkflowNavigation'
import { useResetWorkflow } from '@/state'
import type { ScenarioId } from '@/types'

const SCENARIO_ORDER: readonly ScenarioId[] = ['modernization', 'new-app']
const SCENARIO_ICONS: Record<ScenarioId, LucideIcon> = {
  modernization: RefreshCcw,
  'new-app': Rocket,
}
const SCENARIO_TONES: Record<ScenarioId, ScenarioTone> = {
  modernization: 'primary',
  'new-app': 'ai',
}
/** Insignias de cada escenario: id estable, clave del texto y variante visual. */
const SCENARIO_BADGES: Record<ScenarioId, readonly { id: string; labelKey: MessageKey; variant: 'ai' | 'cyan' | 'info' }[]> = {
  modernization: [
    { id: 'assessment', labelKey: 'scenarios.modernization.badges.assessment', variant: 'info' },
    { id: 'aws', labelKey: 'scenarios.modernization.badges.aws', variant: 'cyan' },
  ],
  'new-app': [{ id: 'ai', labelKey: 'scenarios.new-app.badges.ai', variant: 'ai' }],
}

/** Pantalla inicial: selección de escenario. */
export default function ScenarioSelectorPage() {
  const t = useT()
  const location = useLocation()
  const navigate = useNavigate()
  const resetWorkflow = useResetWorkflow()
  const resetRequest = readResetRequest(location.state)

  // Consume la solicitud de reinicio que dejó la pantalla de origen y la retira del historial (design 3.3, D15).
  useEffect(() => {
    if (!resetRequest) return
    resetWorkflow(resetRequest)
    void navigate(location.pathname, { replace: true, state: null })
  }, [resetRequest, resetWorkflow, navigate, location.pathname])

  return (
    <div className="space-y-8 md:space-y-12">
      <Hero
        eyebrow={t('scenarios.selector.eyebrow')}
        title={t('scenarios.selector.title')}
        subtitle={t('scenarios.selector.subtitle')}
        className="pt-2 md:pt-8"
      />
      <Section aria-label={t('scenarios.selector.title')}>
        <ul className="grid gap-4 md:grid-cols-2 md:gap-6">
          {SCENARIO_ORDER.map((id) => {
            return (
              <li key={id} className="flex">
                <ScenarioCard
                 
                  title={t(`scenarios.${id}.title`)}
                  description={t(`scenarios.${id}.description`)}
                  actionLabel={t(`scenarios.${id}.action`)}
                  to={SCENARIO_ENTRY[id]}
                  icon={SCENARIO_ICONS[id]}
                  tone={SCENARIO_TONES[id]}
                  onActivate={() => resetWorkflow(id)}
                  badges={SCENARIO_BADGES[id].map((badge) => ({ id: badge.id, label: t(badge.labelKey), variant: badge.variant }))}
                />
              </li>
            )
          })}
        </ul>
      </Section>
    </div>
  )
}

