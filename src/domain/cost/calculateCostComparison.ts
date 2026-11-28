/** Cálculo puro de la comparación de costos regionales (design 12.1, Req 12). Centavos enteros, sin React. */
import { pricingModel as defaultPricingModel } from '@/mocks/data/pricing'
import type {
  ArchitectureDefinition,
  AwsRegionId,
  CostComparison,
  CostRow,
  MessageDescriptor,
  RegionCostEstimate,
  RegionDescriptor,
  UsageProfile,
} from '@/types'
import { MICRO_CENTS_PER_CENT, type PricingModel, type ServicePricing, type UsageDriverId } from './pricingModel'

/** Orden fijo de las regiones: [São Paulo, N. Virginia]. */
export const COST_REGIONS: readonly [AwsRegionId, AwsRegionId] = ['sa-east-1', 'us-east-1']

const REGION_DESCRIPTORS: Record<AwsRegionId, RegionDescriptor> = {
  // Nombres y códigos técnicos (design 12.3). São Paulo lleva el sufijo traducible de alternativa regional (A17).
  'sa-east-1': { id: 'sa-east-1', displayName: 'São Paulo (sa-east-1)', shortName: 'São Paulo', suffixKey: 'cost.regionalAlternative', isChileRegion: false },
  'us-east-1': { id: 'us-east-1', displayName: 'US East N. Virginia (us-east-1)', shortName: 'N. Virginia', isChileRegion: false },
}

const USAGE_FIELDS: readonly UsageDriverId[] = [
  'monthlyActiveUsers',
  'monthlyApiRequests',
  'storageGb',
  'dataTransferOutGb',
  'databaseStorageGb',
  'monthlyAiRequests',
]

export interface CostCalculationOptions {
  /** Modelo de precios alternativo (por ejemplo, para pruebas). Por defecto, el ilustrativo. */
  pricing?: PricingModel
  /** Perfil de uso alternativo. Por defecto, el de la arquitectura. */
  usageProfile?: UsageProfile
}

function assertUsage(usage: UsageProfile): void {
  for (const field of USAGE_FIELDS) {
    const value = usage[field]
    if (!Number.isSafeInteger(value) || value < 0) {
      throw new RangeError(`El perfil de uso tiene un valor inválido en ${field}: ${String(value)}`)
    }
  }
}

function assertPrice(value: number, what: string): void {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(`Precio inválido (${what}): ${String(value)}`)
  }
}

/** Redondea micro-centavos a centavos, mitad hacia arriba, con aritmética entera. */
function roundHalfUpToCents(microCents: number): number {
  const shifted = microCents + MICRO_CENTS_PER_CENT / 2
  return (shifted - (shifted % MICRO_CENTS_PER_CENT)) / MICRO_CENTS_PER_CENT
}

/** Costo de una línea (servicio y región): se redondea una sola vez (Req 12.14). */
function lineCents(pricing: ServicePricing, region: AwsRegionId, usage: UsageProfile, serviceId: string): number {
  assertPrice(pricing.fixedMonthlyCents[region], `${serviceId} fijo ${region}`)
  let micro = pricing.fixedMonthlyCents[region] * MICRO_CENTS_PER_CENT
  for (const { driver, microCentsPerUnit } of pricing.drivers) {
    assertPrice(microCentsPerUnit[region], `${serviceId} ${driver} ${region}`)
    micro += usage[driver] * microCentsPerUnit[region]
  }
  if (!Number.isSafeInteger(micro)) {
    throw new RangeError(`El costo de ${serviceId} en ${region} excede el rango admitido`)
  }
  return roundHalfUpToCents(micro)
}

/** Base de cálculo como descriptor: la cantidad es un número crudo que se formatea al mostrarla (Req 26.6). */
function basisOf(pricing: ServicePricing, usage: UsageProfile): MessageDescriptor {
  const primary = pricing.drivers[0]
  if (!primary) return { key: 'cost.basisFixed' }
  return { key: 'cost.basisApprox', params: { quantity: usage[primary.driver], unit: { key: `cost.driverUnits.${primary.driver}` } } }
}

/** Supuestos de la estimación, en orden (design 12.3). */
const ASSUMPTIONS: readonly MessageDescriptor[] = [
  { key: 'cost.assumptions.rounding' },
  { key: 'cost.assumptions.total' },
  { key: 'cost.assumptions.difference' },
]

/**
 * Compara el costo mensual ilustrativo de los servicios de una arquitectura en São Paulo y N. Virginia.
 * Determinista. Lanza `RangeError` si el perfil de uso o los precios no son enteros no negativos, o si un
 * servicio de la arquitectura no tiene precio (no se inventan precios).
 */
export function calculateCostComparison(architecture: ArchitectureDefinition, options: CostCalculationOptions = {}): CostComparison {
  const pricing = options.pricing ?? defaultPricingModel
  const usage = options.usageProfile ?? architecture.usageProfile
  assertUsage(usage)

  const rows: CostRow[] = architecture.services.map((service) => {
    const servicePricing = pricing.services[service.id]
    if (!servicePricing) throw new RangeError(`No hay precios para el servicio ${String(service.id)}`)
    const sa = lineCents(servicePricing, 'sa-east-1', usage, service.id)
    const us = lineCents(servicePricing, 'us-east-1', usage, service.id)
    return {
      serviceId: service.id,
      serviceName: service.name,
      basis: basisOf(servicePricing, usage),
      amountCents: { 'sa-east-1': sa, 'us-east-1': us },
      differenceCents: sa - us,
    }
  })

  const estimate = (region: AwsRegionId): RegionCostEstimate => {
    const lines = rows.map((row) => ({ serviceId: row.serviceId, amountCents: row.amountCents[region] }))
    return {
      region: REGION_DESCRIPTORS[region],
      lines,
      totalCents: lines.reduce((sum, line) => sum + line.amountCents, 0),
    }
  }
  const saoPaulo = estimate('sa-east-1')
  const virginia = estimate('us-east-1')

  const totalDifferenceCents = Math.abs(saoPaulo.totalCents - virginia.totalCents)
  const lowerTotal = Math.min(saoPaulo.totalCents, virginia.totalCents)
  // Un decimal, mitad hacia arriba, con aritmética entera. 0 si el total menor es 0 (sin división por cero).
  const totalDifferencePercent = lowerTotal === 0 ? 0 : Math.round((totalDifferenceCents * 1000) / lowerTotal) / 10
  const cheaperRegion: AwsRegionId | null =
    saoPaulo.totalCents === virginia.totalCents ? null : saoPaulo.totalCents < virginia.totalCents ? 'sa-east-1' : 'us-east-1'

  return {
    id: `cost:${architecture.id}`,
    architectureId: architecture.id,
    currency: 'USD',
    usageProfile: { ...usage },
    rows,
    regions: [saoPaulo, virginia],
    totalDifferenceCents,
    totalDifferencePercent,
    cheaperRegion,
    metadata: {
      pricingModelVersion: pricing.version,
      calculatedAt: pricing.referenceDate,
      currency: 'USD',
      isIllustrative: true,
      roundingRule: 'per-line-half-up-to-cent',
      assumptions: ASSUMPTIONS.map((assumption) => ({ ...assumption })),
    },
  }
}
