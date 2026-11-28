/** Selectores puros del estado de los flujos (design 4.4). */
import { filterLegacyApplications, type SearchTextOf } from '@/domain/catalog/filterLegacyApplications'
import { validateCustomRequirements } from '@/domain/validation'
import type { ApplicationTemplate, DisplayText, LegacyApplication, ModernizationState, NewAppState, SimulationState } from '@/types'

export const selectCanStartAssessment = (state: ModernizationState): boolean => state.selectedApplication !== null

export const selectFilteredApplications = (
  apps: readonly LegacyApplication[],
  state: ModernizationState,
  searchTextOf?: SearchTextOf,
): LegacyApplication[] => filterLegacyApplications(apps, state.filters, searchTextOf)

/** Verdadero si hay una aplicación seleccionada que los filtros actuales no muestran (Req 4.18). */
export function selectIsSelectedHidden(apps: readonly LegacyApplication[], state: ModernizationState, searchTextOf?: SearchTextOf): boolean {
  const selected = state.selectedApplication
  if (!selected) return false
  return !selectFilteredApplications(apps, state, searchTextOf).some((app) => app.id === selected.id)
}

export function selectCanStartGeneration(state: NewAppState): boolean {
  return state.mode === 'template' ? state.selectedTemplateId !== null : validateCustomRequirements(state.customDraft).valid
}

/** Nombre visible de la fuente activa: referencia al de la plantilla elegida o el nombre escrito de la aplicación personalizada. */
export function selectActiveSourceLabel(state: NewAppState, templates: readonly ApplicationTemplate[]): DisplayText | null {
  if (state.mode === 'template') {
    const template = templates.find((candidate) => candidate.id === state.selectedTemplateId)
    return template ? { key: template.nameKey } : null
  }
  const name = state.customDraft.name.trim()
  return name === '' ? null : name
}

export const selectIsRunning = (simulation: Pick<SimulationState<string, unknown>, 'status'>): boolean =>
  simulation.status === 'running'
