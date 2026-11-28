/**
 * Valores que pueden ser idénticos al texto `es` en otro idioma (tarea 25.6, design 19.10, riesgo D-R7).
 * Cada entrada indica el idioma, la clave y el motivo. Una clave fuera de esta lista con el mismo valor que en `es`
 * se considera sin traducir y hace fallar la prueba de estado de traducción.
 * Las claves de decisiones pendientes (A17, A24) se marcan como provisionales; no son excepciones al control.
 */
import type { Locale } from '@/types/i18n'

export type AllowReason = 'product-name' | 'technical-name' | 'placeholder-only' | 'same-word' | 'provisional-A24'

export interface AllowEntry {
  locales: readonly Exclude<Locale, 'es'>[]
  key: string
  reason: AllowReason
  note: string
}

const BOTH = ['en', 'pt-BR'] as const
const PT = ['pt-BR'] as const

export const TRANSLATION_ALLOW_LIST: readonly AllowEntry[] = [
  { locales: BOTH, key: 'common.brand.studio', reason: 'product-name', note: 'Nombre del producto' },
  { locales: BOTH, key: 'scenarios.selector.title', reason: 'product-name', note: 'Nombre del producto' },
  { locales: BOTH, key: 'scenarios.modernization.title', reason: 'provisional-A24', note: 'Nombre de producto; A24 pendiente' },
  { locales: BOTH, key: 'scenarios.new-app.title', reason: 'provisional-A24', note: 'Nombre de producto; A24 pendiente' },
  { locales: BOTH, key: 'scenarios.modernization.badges.aws', reason: 'product-name', note: 'Marca AWS' },
  { locales: BOTH, key: 'architecture.services.api-gateway.category', reason: 'technical-name', note: 'Término técnico "API"' },
  { locales: BOTH, key: 'shell.documentTitle', reason: 'placeholder-only', note: 'Solo marcadores y separador' },
  { locales: BOTH, key: 'workflow.simulation.percentValue', reason: 'placeholder-only', note: 'Solo el porcentaje con formato del idioma' },
  { locales: BOTH, key: 'architecture.connectionItem', reason: 'placeholder-only', note: 'Solo marcadores y flecha' },
  { locales: BOTH, key: 'cost.regionWithSuffix', reason: 'placeholder-only', note: 'Solo marcadores y raya' },
  { locales: BOTH, key: 'cost.basisApprox', reason: 'placeholder-only', note: 'Solo marcadores; la unidad se traduce aparte' },
  { locales: BOTH, key: 'cost.differenceValue', reason: 'placeholder-only', note: 'Solo marcadores' },
  { locales: BOTH, key: 'cost.columns.regionUsd', reason: 'placeholder-only', note: 'Nombre de región y código USD' },
  { locales: PT, key: 'common.actions.confirm', reason: 'same-word', note: '"Confirmar" es igual en pt-BR' },
  { locales: PT, key: 'common.actions.cancel', reason: 'same-word', note: '"Cancelar" es igual en pt-BR' },
  { locales: PT, key: 'common.actions.continue', reason: 'same-word', note: '"Continuar" es igual en pt-BR' },
  { locales: PT, key: 'common.disclaimerLabel', reason: 'same-word', note: '"Aviso" es igual en pt-BR' },
  { locales: PT, key: 'shell.steps.newApp.result', reason: 'same-word', note: '"Resultado" es igual en pt-BR' },
  { locales: PT, key: 'modernization.catalog.filtersButton', reason: 'same-word', note: '"Filtros" es igual en pt-BR' },
  { locales: PT, key: 'modernization.catalog.apply', reason: 'same-word', note: '"Ver resultados" es igual en pt-BR' },
  { locales: PT, key: 'modernization.catalog.all', reason: 'same-word', note: '"Todas" es igual en pt-BR' },
  { locales: PT, key: 'modernization.complexity.high', reason: 'same-word', note: '"Alta" es igual en pt-BR' },
  { locales: PT, key: 'modernization.criticality.high', reason: 'same-word', note: '"Alta" es igual en pt-BR' },
  { locales: PT, key: 'newapp.templates.crm.name', reason: 'same-word', note: '"CRM Comercial" es igual en pt-BR' },
  { locales: PT, key: 'newapp.businessDomain.insurance', reason: 'same-word', note: '"Seguros" es igual en pt-BR' },
  { locales: PT, key: 'newapp.businessDomain.logistics', reason: 'same-word', note: '"Logística" es igual en pt-BR' },
  { locales: PT, key: 'newapp.businessDomain.human-resources', reason: 'same-word', note: '"Recursos humanos" es igual en pt-BR' },
  { locales: PT, key: 'newapp.form.objectivesItem', reason: 'same-word', note: '"Objetivo {n}" es igual en pt-BR' },
  { locales: PT, key: 'cost.tiers.large', reason: 'same-word', note: '"Grande" es igual en pt-BR' },
  { locales: PT, key: 'shell.preferences.language', reason: 'same-word', note: '"Idioma" es igual en pt-BR' },
  { locales: PT, key: 'shell.preferences.theme', reason: 'same-word', note: '"Tema" es igual en pt-BR' },
  { locales: PT, key: 'shell.preferences.themeOptions.light', reason: 'same-word', note: '"Claro" es igual en pt-BR' },
  { locales: PT, key: 'shell.preferences.themeOptions.system', reason: 'same-word', note: '"Sistema" es igual en pt-BR' },
  { locales: PT, key: 'shell.preferences.resolvedTheme.light', reason: 'same-word', note: '"claro" es igual en pt-BR' },
]

/** Claves cuya redacción es provisional por una decisión pendiente. Deben estar traducidas igualmente. */
export const PROVISIONAL_KEYS: readonly { key: string; decision: 'A17' | 'A24' }[] = [
  { key: 'cost.regionalAlternative', decision: 'A17' },
  { key: 'cost.notice.noChileRegion', decision: 'A17' },
  { key: 'cost.notice.illustrative', decision: 'A17' },
  { key: 'scenarios.modernization.title', decision: 'A24' },
  { key: 'scenarios.new-app.title', decision: 'A24' },
]
