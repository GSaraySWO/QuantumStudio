/** Blueprints de las ocho plantillas. `Record<TemplateId, …>` obliga a cubrir todas (Req 10.3). */
import type { Blueprint } from '@/domain/html/blueprint'
import type { TemplateId } from '@/types'
import { crmBlueprint } from './crm'
import { customerServiceBlueprint } from './customerService'
import { documentsBlueprint } from './documents'
import { employeesBlueprint } from './employees'
import { expensesBlueprint } from './expenses'
import { inventoryBlueprint } from './inventory'
import { projectsBlueprint } from './projects'
import { salesDashboardBlueprint } from './salesDashboard'

export const templateBlueprints: Readonly<Record<TemplateId, Blueprint>> = {
  crm: crmBlueprint,
  inventory: inventoryBlueprint,
  employees: employeesBlueprint,
  expenses: expensesBlueprint,
  'sales-dashboard': salesDashboardBlueprint,
  documents: documentsBlueprint,
  projects: projectsBlueprint,
  'customer-service': customerServiceBlueprint,
}