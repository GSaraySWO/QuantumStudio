/** Fixtures de arquitectura para probar el módulo de costos sin acoplarlo a `domain/architecture`. */
import { generateArchitecture } from '@/domain/architecture'
import type { ApplicationSource, ArchitectureDefinition, TemplateId } from '@/types'

export const TEMPLATE_IDS: TemplateId[] = ['crm', 'inventory', 'employees', 'expenses', 'sales-dashboard', 'documents', 'projects', 'customer-service']

export function architectureFor(templateId: TemplateId): ArchitectureDefinition {
  return generateArchitecture({ kind: 'template', templateId })
}

export function architectureForSource(source: ApplicationSource): ArchitectureDefinition {
  return generateArchitecture(source)
}
