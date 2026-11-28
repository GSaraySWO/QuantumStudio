/** Fixtures de costos: modelo de precios con los mismos valores en ambas regiones (caso de totales iguales). */
import type { PricingModel, ServicePricing } from '@/domain/cost'
import { awsServiceIds } from '@/mocks/data/awsServiceCatalog'
import { pricingModel } from '@/mocks/data/pricing'
import type { AwsServiceId } from '@/types'

export function equalPricingModel(): PricingModel {
  const services: Partial<Record<AwsServiceId, ServicePricing>> = {}
  for (const id of awsServiceIds) {
    const p = pricingModel.services[id]
    const us = p.fixedMonthlyCents['us-east-1']
    services[id] = {
      fixedMonthlyCents: { 'sa-east-1': us, 'us-east-1': us },
      drivers: p.drivers.map((d) => ({
        ...d,
        microCentsPerUnit: { 'sa-east-1': d.microCentsPerUnit['us-east-1'], 'us-east-1': d.microCentsPerUnit['us-east-1'] },
      })),
    }
  }
  return { ...pricingModel, services: services as PricingModel['services'] }
}
