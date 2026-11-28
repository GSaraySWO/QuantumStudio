import { ROUTES, SCENARIO_ENTRY } from '@/app/routes'
import type { MessageKey } from '@/i18n/keys'
export interface NavItem {
  labelKey: MessageKey
  to: string
}
/** Elementos de navegación global. Se reutilizan en Header y MobileNav. Las rutas en español no cambian. */
export const NAV_ITEMS: readonly NavItem[] = [
  { labelKey: 'shell.nav.home', to: ROUTES.home },
  { labelKey: 'scenarios.modernization.navLabel', to: SCENARIO_ENTRY.modernization },
  { labelKey: 'scenarios.new-app.navLabel', to: SCENARIO_ENTRY['new-app'] },
]
