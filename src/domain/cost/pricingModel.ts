/** Forma del modelo de precios ilustrativo que consume `calculateCostComparison` (design 12.1). Sin React. */
import type { AwsRegionId, AwsServiceId, UsageProfile } from '@/types'

/** Magnitudes del perfil de uso que pueden generar costo. */
export type UsageDriverId = Exclude<keyof UsageProfile, 'tier'>

/** Centavos de dólar que contiene un centavo expresado en micro-centavos. */
export const MICRO_CENTS_PER_CENT = 1_000_000

export interface PricingDriver {
  driver: UsageDriverId
  /**
   * Precio por unidad en micro-centavos de dólar (1 centavo = 1.000.000). Se usa un entero para que
   * la suma de precios fraccionarios por solicitud no acumule errores de coma flotante.
   */
  microCentsPerUnit: Record<AwsRegionId, number>
}

export interface ServicePricing {
  /** Cargo fijo mensual en centavos enteros. */
  fixedMonthlyCents: Record<AwsRegionId, number>
  /** El primero es el motor principal y se usa para la base de cálculo mostrada. */
  drivers: readonly PricingDriver[]
}

export interface PricingModel {
  version: string
  /** Fecha ISO 8601 fija de referencia de los precios. Mantiene el cálculo determinista. */
  referenceDate: string
  services: Readonly<Record<AwsServiceId, ServicePricing>>
}
