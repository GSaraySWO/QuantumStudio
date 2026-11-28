import { describe, expect, it } from 'vitest'
import { awsServiceIds } from './awsServiceCatalog'
import { getDefaultUsageProfile, pricingModel } from './pricing'
import { templateArchitectureProfiles } from './templateArchitectureProfiles'
import type { TemplateId } from '@/types'

const REGIONS = ['sa-east-1', 'us-east-1'] as const
const TEMPLATE_IDS = Object.keys(templateArchitectureProfiles) as TemplateId[]

describe('pricing (8.1)', () => {
  it('define precio en ambas regiones para cada uno de los nueve servicios', () => {
    expect(Object.keys(pricingModel.services).sort()).toEqual([...awsServiceIds].sort())
    for (const id of awsServiceIds) {
      const pricing = pricingModel.services[id]
      for (const region of REGIONS) {
        expect(pricing.fixedMonthlyCents[region]).toBeTypeOf('number')
        pricing.drivers.forEach((d) => expect(d.microCentsPerUnit[region]).toBeTypeOf('number'))
      }
    }
  })

  it('todos los precios son enteros no negativos', () => {
    for (const id of awsServiceIds) {
      const pricing = pricingModel.services[id]
      for (const region of REGIONS) {
        expect(Number.isSafeInteger(pricing.fixedMonthlyCents[region])).toBe(true)
        expect(pricing.fixedMonthlyCents[region]).toBeGreaterThanOrEqual(0)
        for (const d of pricing.drivers) {
          expect(Number.isSafeInteger(d.microCentsPerUnit[region])).toBe(true)
          expect(d.microCentsPerUnit[region]).toBeGreaterThanOrEqual(0)
        }
      }
    }
  })

  it('São Paulo cuesta entre 20 % y 60 % más que N. Virginia en cada precio (D8, A5)', () => {
    const ratios: number[] = []
    for (const id of awsServiceIds) {
      const pricing = pricingModel.services[id]
      if (pricing.fixedMonthlyCents['us-east-1'] > 0) ratios.push(pricing.fixedMonthlyCents['sa-east-1'] / pricing.fixedMonthlyCents['us-east-1'])
      pricing.drivers.forEach((d) => ratios.push(d.microCentsPerUnit['sa-east-1'] / d.microCentsPerUnit['us-east-1']))
    }
    expect(ratios.length).toBeGreaterThan(9)
    ratios.forEach((ratio) => {
      expect(ratio).toBeGreaterThanOrEqual(1.2)
      expect(ratio).toBeLessThanOrEqual(1.6)
    })
  })

  it('el perfil de uso por defecto de cada plantilla viene de templateArchitectureProfiles', () => {
    for (const id of TEMPLATE_IDS) {
      expect(getDefaultUsageProfile(id)).toEqual(templateArchitectureProfiles[id].usageProfile)
    }
    expect(TEMPLATE_IDS).toHaveLength(8)
  })

  it('el perfil devuelto es una copia: modificarlo no altera la fuente', () => {
    const profile = getDefaultUsageProfile('crm')
    profile.monthlyActiveUsers = 1
    expect(templateArchitectureProfiles.crm.usageProfile.monthlyActiveUsers).not.toBe(1)
  })

  it('rechaza plantillas desconocidas', () => {
    expect(() => getDefaultUsageProfile('nope' as TemplateId)).toThrow(RangeError)
  })

  it('los perfiles de uso son enteros no negativos y Bedrock coincide con el uso de IA', () => {
    for (const id of TEMPLATE_IDS) {
      const { usageProfile, traits } = templateArchitectureProfiles[id]
      const { tier, ...numbers } = usageProfile
      expect(['small', 'medium', 'large']).toContain(tier)
      Object.values(numbers).forEach((v) => expect(Number.isSafeInteger(v) && v >= 0).toBe(true))
      expect(usageProfile.monthlyAiRequests > 0).toBe(traits.usesAi)
    }
  })
})
