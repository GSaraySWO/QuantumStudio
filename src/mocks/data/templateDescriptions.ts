/**
 * Descripción breve de cada plantilla (Req 7.2). Única fuente: la usan el catálogo de plantillas y los blueprints.
 * Se separa de los blueprints para que el catálogo inicial no cargue los blueprints (se cargan con el generador HTML, Req 19.5).
 */
import type { TemplateId } from '@/types'

export const templateDescriptions: Readonly<Record<TemplateId, string>> = {
  crm: 'Gestión de clientes, oportunidades y seguimiento comercial.',
  inventory: 'Existencias, movimientos y alertas de reposición por bodega.',
  employees: 'Directorio de personal, solicitudes de ausencia y estructura por área.',
  expenses: 'Rendición de gastos, aprobaciones y control por centro de costo.',
  'sales-dashboard': 'Indicadores de ventas por región, producto y vendedor.',
  documents: 'Repositorio de documentos con carpetas, versiones y resúmenes.',
  projects: 'Tareas, responsables y avance de proyectos por equipo.',
  'customer-service': 'Casos de soporte, conversaciones y base de conocimiento con asistente.',
}
