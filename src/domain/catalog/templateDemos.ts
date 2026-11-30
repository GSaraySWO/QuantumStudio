import type { TemplateId } from '@/types'

const templateDemoPaths: Readonly<Record<TemplateId, string>> = {
  crm: 'qsd/01_crm_comercial.html',
  inventory: 'qsd/02_control_inventario.html',
  employees: 'qsd/03_gestion_empleados.html',
  expenses: 'qsd/04_gestion_gastos.html',
  'sales-dashboard': 'qsd/05_tablero_ventas.html',
  documents: 'qsd/06_gestion_documental.html',
  projects: 'qsd/07_gestion_proyectos.html',
  'customer-service': 'qsd/08_portal_atencion_cliente.html',
}

export function templateDemoUrl(templateId: TemplateId): string {
  return `${import.meta.env.BASE_URL}${templateDemoPaths[templateId]}`
}
