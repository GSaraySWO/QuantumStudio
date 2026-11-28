/**
 * Precios ilustrativos por servicio y región, y perfil de uso por defecto de cada plantilla
 * (design 12.1, decisión D8, supuesto A5). NO son precios oficiales de AWS.
 * Dirección de precios: São Paulo (sa-east-1) entre 20 % y 60 % por encima de N. Virginia (us-east-1).
 * Sin dependencias de React.
 */
import type { PricingModel } from '@/domain/cost/pricingModel'
import type { TemplateId, UsageProfile } from '@/types'
import { templateArchitectureProfiles } from './templateArchitectureProfiles'

export const PRICING_MODEL_VERSION = '1.0.0'

/** Precios en centavos (cargos fijos) y micro-centavos por unidad (1 centavo = 1.000.000). */
export const pricingModel: PricingModel = {
  version: PRICING_MODEL_VERSION,
  referenceDate: '2025-01-01T00:00:00.000Z',
  services: {
    cloudfront: {
      fixedMonthlyCents: { 'sa-east-1': 0, 'us-east-1': 0 },
      drivers: [
        { driver: 'dataTransferOutGb', microCentsPerUnit: { 'sa-east-1': 12_000_000, 'us-east-1': 8_500_000 } },
        { driver: 'monthlyApiRequests', microCentsPerUnit: { 'sa-east-1': 110, 'us-east-1': 75 } },
      ],
    },
    s3: {
      fixedMonthlyCents: { 'sa-east-1': 0, 'us-east-1': 0 },
      drivers: [{ driver: 'storageGb', microCentsPerUnit: { 'sa-east-1': 3_335_000, 'us-east-1': 2_300_000 } }],
    },
    amplify: {
      fixedMonthlyCents: { 'sa-east-1': 0, 'us-east-1': 0 },
      drivers: [
        { driver: 'dataTransferOutGb', microCentsPerUnit: { 'sa-east-1': 21_000_000, 'us-east-1': 15_000_000 } },
        { driver: 'storageGb', microCentsPerUnit: { 'sa-east-1': 3_000_000, 'us-east-1': 2_300_000 } },
      ],
    },
    'api-gateway': {
      fixedMonthlyCents: { 'sa-east-1': 0, 'us-east-1': 0 },
      drivers: [{ driver: 'monthlyApiRequests', microCentsPerUnit: { 'sa-east-1': 450, 'us-east-1': 350 } }],
    },
    lambda: {
      fixedMonthlyCents: { 'sa-east-1': 0, 'us-east-1': 0 },
      drivers: [{ driver: 'monthlyApiRequests', microCentsPerUnit: { 'sa-east-1': 135, 'us-east-1': 100 } }],
    },
    dynamodb: {
      fixedMonthlyCents: { 'sa-east-1': 0, 'us-east-1': 0 },
      drivers: [
        { driver: 'monthlyApiRequests', microCentsPerUnit: { 'sa-east-1': 210, 'us-east-1': 150 } },
        { driver: 'databaseStorageGb', microCentsPerUnit: { 'sa-east-1': 40_000_000, 'us-east-1': 25_000_000 } },
      ],
    },
    rds: {
      fixedMonthlyCents: { 'sa-east-1': 3_500, 'us-east-1': 2_500 },
      drivers: [{ driver: 'databaseStorageGb', microCentsPerUnit: { 'sa-east-1': 18_400_000, 'us-east-1': 11_500_000 } }],
    },
    cognito: {
      fixedMonthlyCents: { 'sa-east-1': 0, 'us-east-1': 0 },
      drivers: [{ driver: 'monthlyActiveUsers', microCentsPerUnit: { 'sa-east-1': 715_000, 'us-east-1': 550_000 } }],
    },
    bedrock: {
      fixedMonthlyCents: { 'sa-east-1': 0, 'us-east-1': 0 },
      drivers: [{ driver: 'monthlyAiRequests', microCentsPerUnit: { 'sa-east-1': 560_000, 'us-east-1': 400_000 } }],
    },
  },
}

/**
 * Perfil de uso por defecto de una plantilla. La fuente única es `templateArchitectureProfiles`
 * (fase 7); aquí solo se expone una copia para el módulo de costos.
 */
export function getDefaultUsageProfile(templateId: TemplateId): UsageProfile {
  const profile = templateArchitectureProfiles[templateId]
  if (!profile) throw new RangeError(`Plantilla desconocida: ${String(templateId)}`)
  return { ...profile.usageProfile }
}
