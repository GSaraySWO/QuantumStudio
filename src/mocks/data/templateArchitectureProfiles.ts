/**
 * Perfil de arquitectura y uso de cada plantilla (design 11.2, decisión D12).
 * Es la fuente única del mapeo plantilla → rasgos; `deriveTraits` lo consulta.
 * Supuesto: los perfiles de uso son ilustrativos; la fase 8 puede reutilizarlos como valor por defecto.
 */
import type { ArchitectureTraits, TemplateId, UsageProfile } from '@/types'

export interface TemplateArchitectureProfile {
  traits: ArchitectureTraits
  usageProfile: UsageProfile
  /** La plantilla guarda y lee archivos, por lo que Lambda se conecta con S3 (design 11.1, regla 8). */
  usesFiles: boolean
}

export const templateArchitectureProfiles: Readonly<Record<TemplateId, TemplateArchitectureProfile>> = {
  crm: {
    traits: { dataModel: 'relational', requiresAuth: true, usesAi: true },
    usageProfile: { tier: 'medium', monthlyActiveUsers: 500, monthlyApiRequests: 1_500_000, storageGb: 50, dataTransferOutGb: 200, databaseStorageGb: 100, monthlyAiRequests: 20_000 },
    usesFiles: false,
  },
  inventory: {
    traits: { dataModel: 'relational', requiresAuth: true, usesAi: false },
    usageProfile: { tier: 'medium', monthlyActiveUsers: 300, monthlyApiRequests: 2_000_000, storageGb: 30, dataTransferOutGb: 120, databaseStorageGb: 150, monthlyAiRequests: 0 },
    usesFiles: false,
  },
  employees: {
    traits: { dataModel: 'relational', requiresAuth: true, usesAi: false },
    usageProfile: { tier: 'small', monthlyActiveUsers: 150, monthlyApiRequests: 400_000, storageGb: 20, dataTransferOutGb: 40, databaseStorageGb: 30, monthlyAiRequests: 0 },
    usesFiles: false,
  },
  expenses: {
    traits: { dataModel: 'relational', requiresAuth: true, usesAi: true },
    usageProfile: { tier: 'small', monthlyActiveUsers: 200, monthlyApiRequests: 600_000, storageGb: 40, dataTransferOutGb: 60, databaseStorageGb: 40, monthlyAiRequests: 10_000 },
    usesFiles: false,
  },
  'sales-dashboard': {
    traits: { dataModel: 'document', requiresAuth: true, usesAi: true },
    usageProfile: { tier: 'medium', monthlyActiveUsers: 400, monthlyApiRequests: 3_000_000, storageGb: 25, dataTransferOutGb: 250, databaseStorageGb: 60, monthlyAiRequests: 15_000 },
    usesFiles: false,
  },
  documents: {
    traits: { dataModel: 'document', requiresAuth: true, usesAi: true },
    usageProfile: { tier: 'large', monthlyActiveUsers: 1_000, monthlyApiRequests: 2_500_000, storageGb: 500, dataTransferOutGb: 400, databaseStorageGb: 50, monthlyAiRequests: 30_000 },
    usesFiles: true,
  },
  projects: {
    traits: { dataModel: 'relational', requiresAuth: true, usesAi: false },
    usageProfile: { tier: 'medium', monthlyActiveUsers: 250, monthlyApiRequests: 1_000_000, storageGb: 60, dataTransferOutGb: 90, databaseStorageGb: 70, monthlyAiRequests: 0 },
    usesFiles: false,
  },
  'customer-service': {
    traits: { dataModel: 'document', requiresAuth: true, usesAi: true },
    usageProfile: { tier: 'large', monthlyActiveUsers: 2_000, monthlyApiRequests: 5_000_000, storageGb: 80, dataTransferOutGb: 300, databaseStorageGb: 120, monthlyAiRequests: 60_000 },
    usesFiles: false,
  },
}
