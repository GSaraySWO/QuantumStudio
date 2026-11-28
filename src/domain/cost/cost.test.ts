import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { expectKeysResolveInAllLocales, tFor } from '@/test/localeFixtures'
import { awsServiceIds } from '@/mocks/data/awsServiceCatalog'
import { getDefaultUsageProfile, pricingModel } from '@/mocks/data/pricing'
import { equalPricingModel } from '@/test/costFixtures'
import { architectureFor, architectureForSource, TEMPLATE_IDS } from '@/test/architectureFixtures'
import type { ApplicationSource, ArchitectureDefinition, AwsServiceId, UsageProfile } from '@/types'
import { calculateCostComparison } from './calculateCostComparison'
import type { PricingModel, ServicePricing } from './pricingModel'

const arch = architectureFor
const customSource = (features: string[], userTypes: string[]): ApplicationSource => ({
  kind: 'custom',
  requirements: { name: 'App', description: 'Una descripción suficientemente larga.', domain: 'retail', objectives: ['Objetivo'], features, userTypes },
})
const usage = (overrides: Partial<UsageProfile> = {}): UsageProfile => ({
  tier: 'small',
  monthlyActiveUsers: 100,
  monthlyApiRequests: 100_000,
  storageGb: 10,
  dataTransferOutGb: 10,
  databaseStorageGb: 10,
  monthlyAiRequests: 1000,
  ...overrides,
})
/** Modelo con los mismos precios en ambas regiones. */
const equalPricing: PricingModel = equalPricingModel()

/** Modelo de un solo servicio con precios elegidos para probar el redondeo. */
const singlePricing = (microSa: number, microUs: number, fixedSa = 0, fixedUs = 0): PricingModel => ({
  ...pricingModel,
  services: {
    ...pricingModel.services,
    lambda: { fixedMonthlyCents: { 'sa-east-1': fixedSa, 'us-east-1': fixedUs }, drivers: [{ driver: 'monthlyApiRequests', microCentsPerUnit: { 'sa-east-1': microSa, 'us-east-1': microUs } }] },
  },
})
const lambdaOnly = (): ArchitectureDefinition => {
  const a = arch('crm')
  return { ...a, services: a.services.filter((s) => s.id === 'lambda') }
}

describe('calculateCostComparison (8.2)', () => {
  it.each(TEMPLATE_IDS)('plantilla %s: totales iguales a la suma de filas y valores no negativos', (id) => {
    const cost = calculateCostComparison(arch(id))
    const [sa, us] = cost.regions
    expect(sa.totalCents).toBe(cost.rows.reduce((s, r) => s + r.amountCents['sa-east-1'], 0))
    expect(us.totalCents).toBe(cost.rows.reduce((s, r) => s + r.amountCents['us-east-1'], 0))
    expect(sa.lines.reduce((s, l) => s + l.amountCents, 0)).toBe(sa.totalCents)
    expect(us.lines.reduce((s, l) => s + l.amountCents, 0)).toBe(us.totalCents)
    cost.rows.forEach((r) => {
      expect(Number.isInteger(r.amountCents['sa-east-1']) && r.amountCents['sa-east-1'] >= 0).toBe(true)
      expect(Number.isInteger(r.amountCents['us-east-1']) && r.amountCents['us-east-1'] >= 0).toBe(true)
      expect(r.differenceCents).toBe(r.amountCents['sa-east-1'] - r.amountCents['us-east-1'])
      expect(tFor('es').message(r.basis).length).toBeGreaterThan(0)
    })
    expect(cost.totalDifferenceCents).toBe(Math.abs(sa.totalCents - us.totalCents))
  })

  it('con los precios por defecto São Paulo es más cara y N. Virginia es la más económica (A5)', () => {
    TEMPLATE_IDS.forEach((id) => {
      const cost = calculateCostComparison(arch(id))
      expect(cost.cheaperRegion).toBe('us-east-1')
      expect(cost.regions[0].totalCents).toBeGreaterThan(cost.regions[1].totalCents)
    })
  })

  it('el orden de regiones es [sa-east-1, us-east-1] y ninguna se modela como Chile', () => {
    const cost = calculateCostComparison(arch('crm'))
    expect(cost.regions.map((r) => r.region.id)).toEqual(['sa-east-1', 'us-east-1'])
    // Nombres técnicos sin traducir; el sufijo de São Paulo es una clave (A17, pendiente).
    expect(cost.regions[0].region.displayName).toBe('São Paulo (sa-east-1)')
    expect(cost.regions[1].region.displayName).toBe('US East N. Virginia (us-east-1)')
    expect(cost.regions[0].region.suffixKey).toBe('cost.regionalAlternative')
    expect(cost.regions[1].region.suffixKey).toBeUndefined()
    const es = tFor('es')
    expect(es('cost.regionWithSuffix', { name: cost.regions[0].region.displayName, suffix: { key: 'cost.regionalAlternative' } })).toBe(
      'São Paulo (sa-east-1) — alternativa regional para Chile',
    )
    for (const region of cost.regions) expect(region.region.displayName).not.toMatch(/chile/i)
    cost.regions.forEach((r) => expect(r.region.isChileRegion).toBe(false))
  })

  it('es determinista y no muta la entrada', () => {
    const a = arch('documents')
    const snapshot = JSON.stringify(a)
    expect(calculateCostComparison(a)).toEqual(calculateCostComparison(a))
    expect(JSON.stringify(a)).toBe(snapshot)
  })

  it('solo cotiza los servicios de la arquitectura, en su orden', () => {
    const a = arch('inventory')
    const cost = calculateCostComparison(a)
    expect(cost.rows.map((r) => r.serviceId)).toEqual(a.services.map((s) => s.id))
    expect(cost.rows.map((r) => r.serviceName)).toEqual(a.services.map((s) => s.name))
    expect(cost.rows.some((r) => r.serviceId === 'bedrock')).toBe(false)
    expect(calculateCostComparison(arch('crm')).rows.some((r) => r.serviceId === 'bedrock')).toBe(true)
  })

  it('la estimación varía con los servicios seleccionados', () => {
    const withAi = calculateCostComparison(arch('crm'), { usageProfile: usage() })
    const withoutAi = calculateCostComparison(arch('inventory'), { usageProfile: usage() })
    expect(withAi.regions[1].totalCents).not.toBe(withoutAi.regions[1].totalCents)
    const bedrock = withAi.rows.find((r) => r.serviceId === 'bedrock')
    expect(bedrock?.amountCents['us-east-1']).toBe(400) // 1000 solicitudes × 0,4 ¢
  })

  it('la estimación varía con el perfil de uso y lo devuelve en el resultado', () => {
    const a = arch('crm')
    const small = calculateCostComparison(a, { usageProfile: usage() })
    const big = calculateCostComparison(a, { usageProfile: usage({ monthlyApiRequests: 50_000_000 }) })
    expect(big.regions[1].totalCents).toBeGreaterThan(small.regions[1].totalCents)
    expect(small.usageProfile).toEqual(usage())
    expect(calculateCostComparison(a).usageProfile).toEqual(a.usageProfile)
  })

  it('usa el perfil por defecto de la plantilla (fuente única templateArchitectureProfiles)', () => {
    TEMPLATE_IDS.forEach((id) => expect(calculateCostComparison(arch(id)).usageProfile).toEqual(getDefaultUsageProfile(id)))
  })

  it('totales iguales con precios inyectados: cheaperRegion es null y la diferencia es 0', () => {
    const cost = calculateCostComparison(arch('crm'), { pricing: equalPricing })
    expect(cost.regions[0].totalCents).toBe(cost.regions[1].totalCents)
    expect(cost.cheaperRegion).toBeNull()
    expect(cost.totalDifferenceCents).toBe(0)
    expect(cost.totalDifferencePercent).toBe(0)
  })

  it('totales cero: sin división por cero ni valores NaN', () => {
    const zero = usage({ monthlyActiveUsers: 0, monthlyApiRequests: 0, storageGb: 0, dataTransferOutGb: 0, databaseStorageGb: 0, monthlyAiRequests: 0 })
    const cost = calculateCostComparison(arch('inventory'), { usageProfile: zero, pricing: singlePricing(1, 1) })
    // RDS conserva su cargo fijo, así que se prueba también una arquitectura sin servicios con cargo.
    expect(Number.isFinite(cost.totalDifferencePercent)).toBe(true)
    const empty = calculateCostComparison({ ...arch('crm'), services: [] })
    expect(empty.rows).toEqual([])
    expect(empty.regions.map((r) => r.totalCents)).toEqual([0, 0])
    expect(empty.totalDifferencePercent).toBe(0)
    expect(empty.cheaperRegion).toBeNull()
    const free = calculateCostComparison(lambdaOnly(), { usageProfile: zero })
    expect(free.regions.map((r) => r.totalCents)).toEqual([0, 0])
    expect(free.totalDifferencePercent).toBe(0)
    expect(free.cheaperRegion).toBeNull()
  })

  it('total menor cero y mayor positivo: porcentaje 0 y región más económica definida', () => {
    const cost = calculateCostComparison(lambdaOnly(), { usageProfile: usage(), pricing: singlePricing(1_000_000, 0) })
    expect(cost.regions[1].totalCents).toBe(0)
    expect(cost.regions[0].totalCents).toBe(100_000)
    expect(cost.cheaperRegion).toBe('us-east-1')
    expect(cost.totalDifferencePercent).toBe(0)
  })

  it('porcentaje relativo al total menor con un decimal', () => {
    // sa = 150 ¢, us = 100 ¢ → 50,0 %
    const a = calculateCostComparison(lambdaOnly(), { usageProfile: usage({ monthlyApiRequests: 100 }), pricing: singlePricing(1_500_000, 1_000_000) })
    expect(a.regions.map((r) => r.totalCents)).toEqual([150, 100])
    expect(a.totalDifferenceCents).toBe(50)
    expect(a.totalDifferencePercent).toBe(50)
    // sa = 100, us = 300 → diferencia 200 sobre 100 = 200,0 %; la menor es sa
    const b = calculateCostComparison(lambdaOnly(), { usageProfile: usage({ monthlyApiRequests: 100 }), pricing: singlePricing(1_000_000, 3_000_000) })
    expect(b.cheaperRegion).toBe('sa-east-1')
    expect(b.totalDifferencePercent).toBe(200)
    // 1/3 → 33,3 %
    const c = calculateCostComparison(lambdaOnly(), { usageProfile: usage({ monthlyApiRequests: 3 }), pricing: singlePricing(1_000_000, 3_000_000, 0, 0) })
    expect(c.regions.map((r) => r.totalCents)).toEqual([3, 9])
    expect(c.totalDifferencePercent).toBe(200)
    const d = calculateCostComparison(lambdaOnly(), { usageProfile: usage({ monthlyApiRequests: 1 }), pricing: singlePricing(4_000_000, 3_000_000) })
    expect(d.regions.map((r) => r.totalCents)).toEqual([4, 3])
    expect(d.totalDifferencePercent).toBe(33.3)
  })

  it('redondea una sola vez por línea, mitad hacia arriba', () => {
    const at = (micro: number) => calculateCostComparison(lambdaOnly(), { usageProfile: usage({ monthlyApiRequests: 1 }), pricing: singlePricing(micro, micro) }).rows[0]?.amountCents['us-east-1']
    expect(at(499_999)).toBe(0)
    expect(at(500_000)).toBe(1)
    expect(at(1_499_999)).toBe(1)
    expect(at(1_500_000)).toBe(2)
    // Cada línea se redondea una vez: 3 solicitudes × 0,4 ¢ = 1,2 ¢ → 1 ¢ (no 3 × round(0,4) = 0).
    const once = calculateCostComparison(lambdaOnly(), { usageProfile: usage({ monthlyApiRequests: 3 }), pricing: singlePricing(400_000, 400_000) })
    expect(once.rows[0]?.amountCents['us-east-1']).toBe(1)
  })

  it('la suma de líneas redondeadas puede diferir de redondear la suma: el total usa las líneas', () => {
    const a = arch('crm')
    const cost = calculateCostComparison(a)
    const lineSum = cost.rows.reduce((s, r) => s + r.amountCents['us-east-1'], 0)
    expect(cost.regions[1].totalCents).toBe(lineSum)
  })

  it('no acumula error de coma flotante con precios fraccionarios por solicitud', () => {
    // 10 M de solicitudes × 0,00035 ¢ = 3.500 ¢ exactos.
    const cost = calculateCostComparison(lambdaOnly(), { usageProfile: usage({ monthlyApiRequests: 10_000_000 }), pricing: singlePricing(350, 350) })
    expect(cost.rows[0]?.amountCents['us-east-1']).toBe(3500)
  })

  it('cargos fijos: se suman al uso y se mantienen con uso cero', () => {
    const pricing = singlePricing(0, 0, 3500, 2500)
    const cost = calculateCostComparison(lambdaOnly(), { usageProfile: usage(), pricing })
    expect(cost.rows[0]?.amountCents).toEqual({ 'sa-east-1': 3500, 'us-east-1': 2500 })
    expect(cost.rows[0]?.differenceCents).toBe(1000)
  })

  it('servicio con costo cero en ambas regiones es válido', () => {
    const cost = calculateCostComparison(lambdaOnly(), { usageProfile: usage({ monthlyApiRequests: 0 }) })
    expect(cost.rows[0]?.amountCents).toEqual({ 'sa-east-1': 0, 'us-east-1': 0 })
    expect(cost.rows[0]?.differenceCents).toBe(0)
  })

  it('servicio sin precio: error explícito, sin inventar un valor', () => {
    const rest: Partial<Record<AwsServiceId, ServicePricing>> = { ...pricingModel.services }
    delete rest.lambda
    const missing: PricingModel = { ...pricingModel, services: rest as PricingModel['services'] }
    expect(() => calculateCostComparison(arch('crm'), { pricing: missing })).toThrow(/lambda/)
  })

  it('rechaza precios y perfiles de uso inválidos', () => {
    const a = arch('crm')
    expect(() => calculateCostComparison(a, { usageProfile: usage({ storageGb: -1 }) })).toThrow(RangeError)
    expect(() => calculateCostComparison(a, { usageProfile: usage({ storageGb: 1.5 }) })).toThrow(RangeError)
    expect(() => calculateCostComparison(a, { usageProfile: usage({ monthlyAiRequests: Number.NaN }) })).toThrow(RangeError)
    expect(() => calculateCostComparison(lambdaOnly(), { pricing: singlePricing(-1, 1) })).toThrow(RangeError)
    expect(() => calculateCostComparison(lambdaOnly(), { pricing: singlePricing(1.5, 1) })).toThrow(RangeError)
    expect(() => calculateCostComparison(lambdaOnly(), { pricing: singlePricing(1, 1, -5, 0) })).toThrow(RangeError)
    expect(() => calculateCostComparison(lambdaOnly(), { usageProfile: usage({ monthlyApiRequests: Number.MAX_SAFE_INTEGER }), pricing: singlePricing(9, 9) })).toThrow(RangeError)
  })

  it('metadatos: ilustrativos, USD, regla de redondeo, fecha fija y supuestos visibles', () => {
    const cost = calculateCostComparison(arch('crm'))
    expect(cost.currency).toBe('USD')
    expect(cost.metadata).toMatchObject({ isIllustrative: true, currency: 'USD', roundingRule: 'per-line-half-up-to-cent', pricingModelVersion: pricingModel.version, calculatedAt: pricingModel.referenceDate })
    expect(cost.metadata.assumptions.length).toBeGreaterThan(0)
    expect(cost.architectureId).toBe(arch('crm').id)
  })

  it('la base de cálculo menciona la cantidad con separador de miles', () => {
    const cost = calculateCostComparison(arch('crm'))
    const gateway = cost.rows.find((r) => r.serviceId === 'api-gateway')
    const es = tFor('es')
    expect(gateway && es.message(gateway.basis)).toBe('≈ 1.500.000 solicitudes/mes')
    const rds = cost.rows.find((r) => r.serviceId === 'rds')
    expect(rds && es.message(rds.basis)).toBe('≈ 100 GB de base de datos')
    // La base de cálculo lleva la cantidad como número crudo (Req 26.6).
    expect(gateway?.basis.params?.quantity).toBe(1_500_000)
    expectKeysResolveInAllLocales(
      [...cost.rows.map((r) => r.basis.key), ...cost.metadata.assumptions.map((a) => a.key), 'cost.regionalAlternative', 'cost.notice.noChileRegion', 'cost.notice.illustrative'],
      'cost',
    )
    expect(JSON.stringify(cost)).not.toMatch(/[áéíóúñ]/)
  })

  it('arquitecturas personalizadas también se cotizan', () => {
    const a = architectureForSource(customSource(['Reportes', 'Chat con IA', 'Adjuntar documentos'], ['Admin']))
    const cost = calculateCostComparison(a)
    expect(cost.rows).toHaveLength(a.services.length)
    expect(cost.regions[0].totalCents).toBeGreaterThanOrEqual(cost.regions[1].totalCents)
  })
})

describe('suite de lógica de costos (8.3)', () => {
  const usageArb: fc.Arbitrary<UsageProfile> = fc.record({
    tier: fc.constantFrom('small' as const, 'medium' as const, 'large' as const),
    monthlyActiveUsers: fc.integer({ min: 0, max: 1_000_000 }),
    monthlyApiRequests: fc.integer({ min: 0, max: 1_000_000_000 }),
    storageGb: fc.integer({ min: 0, max: 1_000_000 }),
    dataTransferOutGb: fc.integer({ min: 0, max: 1_000_000 }),
    databaseStorageGb: fc.integer({ min: 0, max: 1_000_000 }),
    monthlyAiRequests: fc.integer({ min: 0, max: 100_000_000 }),
  })
  const subsetArb = fc.subarray([...awsServiceIds], { minLength: 0 })
  const archWith = (ids: AwsServiceId[]): ArchitectureDefinition => {
    const a = arch('crm')
    const all = architectureFor('documents')
    const pool = new Map([...a.services, ...all.services].map((s) => [s.id, s]))
    return { ...a, services: ids.map((id) => pool.get(id)).filter((s): s is NonNullable<typeof s> => s !== undefined) }
  }

  it('el total es la suma de las filas y todos los valores son no negativos', () => {
    fc.assert(
      fc.property(usageArb, subsetArb, (profile, ids) => {
        const cost = calculateCostComparison(archWith(ids), { usageProfile: profile })
        for (const [i, region] of (['sa-east-1', 'us-east-1'] as const).entries()) {
          expect(cost.regions[i]?.totalCents).toBe(cost.rows.reduce((s, r) => s + r.amountCents[region], 0))
          cost.rows.forEach((r) => expect(Number.isSafeInteger(r.amountCents[region]) && r.amountCents[region] >= 0).toBe(true))
        }
        expect(cost.totalDifferenceCents).toBeGreaterThanOrEqual(0)
        expect(cost.totalDifferencePercent).toBeGreaterThanOrEqual(0)
        expect(Number.isFinite(cost.totalDifferencePercent)).toBe(true)
      }),
      { numRuns: 200 },
    )
  })

  it('misma entrada, misma salida', () => {
    fc.assert(
      fc.property(usageArb, subsetArb, (profile, ids) => {
        const a = archWith(ids)
        expect(calculateCostComparison(a, { usageProfile: profile })).toEqual(calculateCostComparison(a, { usageProfile: profile }))
      }),
      { numRuns: 100 },
    )
  })

  it('cheaperRegion es coherente con los totales y con la diferencia', () => {
    fc.assert(
      fc.property(usageArb, subsetArb, (profile, ids) => {
        const cost = calculateCostComparison(archWith(ids), { usageProfile: profile })
        const [sa, us] = [cost.regions[0].totalCents, cost.regions[1].totalCents]
        expect(cost.cheaperRegion).toBe(sa === us ? null : sa < us ? 'sa-east-1' : 'us-east-1')
        expect(cost.cheaperRegion === null).toBe(cost.totalDifferenceCents === 0)
      }),
      { numRuns: 100 },
    )
  })

  it('cualquier perfil de uso en rango produce un resultado válido sobre cualquier plantilla', () => {
    fc.assert(
      fc.property(usageArb, fc.constantFrom(...TEMPLATE_IDS), (profile, id) => {
        expect(() => calculateCostComparison(arch(id), { usageProfile: profile })).not.toThrow()
      }),
      { numRuns: 100 },
    )
  })

  it('con los precios por defecto São Paulo nunca es más barata que N. Virginia', () => {
    fc.assert(
      fc.property(usageArb, subsetArb, (profile, ids) => {
        const cost = calculateCostComparison(archWith(ids), { usageProfile: profile })
        cost.rows.forEach((r) => expect(r.differenceCents).toBeGreaterThanOrEqual(0))
      }),
      { numRuns: 100 },
    )
  })
})
