/**
 * Catálogo de las ocho plantillas (Req 7.1, 7.2). Rasgos y perfil de uso salen de `templateArchitectureProfiles`;
 * nombre y descripción son claves de diccionario (`newapp.templates.<id>.*`, design 19.8).
 * Aquí solo se define el orden de presentación y el icono de cada plantilla. Sin React.
 */
import type { ApplicationTemplate, TemplateId } from '@/types'
import { templateArchitectureProfiles } from './templateArchitectureProfiles'
/** Orden del Req 7.1 e icono (clave de `ICON_MAP`) de cada plantilla. */
const TEMPLATE_PRESENTATION: readonly { id: TemplateId; iconKey: string }[] = [
  { id: 'crm', iconKey: 'users' },
  { id: 'inventory', iconKey: 'modules' },
  { id: 'employees', iconKey: 'security' },
  { id: 'expenses', iconKey: 'performance' },
  { id: 'sales-dashboard', iconKey: 'analytics' },
  { id: 'documents', iconKey: 'document' },
  { id: 'projects', iconKey: 'network' },
  { id: 'customer-service', iconKey: 'ai' },
]
export const templateIds: readonly TemplateId[] = TEMPLATE_PRESENTATION.map((entry) => entry.id)
/** Clave del nombre visible de una plantilla. */
export const templateNameKey = (id: TemplateId) => `newapp.templates.${id}.name` as const
export const templateDescriptionKey = (id: TemplateId) => `newapp.templates.${id}.description` as const
export const applicationTemplates: readonly ApplicationTemplate[] = TEMPLATE_PRESENTATION.map(({ id, iconKey }) => {
  const profile = templateArchitectureProfiles[id]
  return {
    id,
    nameKey: templateNameKey(id),
    descriptionKey: templateDescriptionKey(id),
    iconKey,
    traits: profile.traits,
    usageProfile: profile.usageProfile,
  }
})
