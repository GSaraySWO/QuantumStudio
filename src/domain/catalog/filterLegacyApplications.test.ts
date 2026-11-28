import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import type { BusinessCriticality, CatalogFilters, Complexity, LegacyApplication, LegacyTechnology } from '@/types'
import { EMPTY_CATALOG_FILTERS, filterLegacyApplications as filterWith, type SearchTextOf } from './filterLegacyApplications'
import { technologyLabels } from './technologies'

const TEXT = new Map<string, { name: string; description: string }>()
const nameOf = (a: LegacyApplication) => TEXT.get(a.id)?.name ?? ''
const app = (
  id: string,
  name: string,
  technology: LegacyTechnology,
  complexity: Complexity,
  criticality: BusinessCriticality,
  description = `Descripción de ${name}`,
): LegacyApplication => {
  TEXT.set(id, { name, description })
  return {
    id,
    nameKey: 'modernization.catalog.apps.legacy-01.name',
    descriptionKey: 'modernization.catalog.apps.legacy-01.description',
    technology,
    version: '1.0',
    ageYears: 10,
    complexity,
    criticality,
  }
}
/** Texto visible de cada aplicación de prueba, como lo entrega la estrategia de búsqueda (design 19.9). */
const searchText: SearchTextOf = (a) => [nameOf(a), TEXT.get(a.id)?.description ?? '', technologyLabels[a.technology]].join('\n')
const filterLegacyApplications = (list: readonly LegacyApplication[], f: CatalogFilters) => filterWith(list, f, searchText)

const apps: LegacyApplication[] = [
  app('1', 'Core Bancario', 'cobol-zos', 'very-high', 'mission-critical', 'Procesa transacciones (A+B) [lote]'),
  app('2', 'Portal de Pólizas', 'java8-spring', 'medium', 'high'),
  app('3', 'Gestión de Pedidos', 'oracle-forms', 'high', 'high'),
  app('4', 'Control de Inventario', 'vb6-sqlserver', 'low', 'low'),
  app('5', 'Nómina', 'dotnet35', 'medium', 'medium'),
  app('6', 'Sitio Corporativo', 'php5-mysql', 'low', 'low'),
]
const filters = (patch: Partial<CatalogFilters> = {}): CatalogFilters => ({ ...EMPTY_CATALOG_FILTERS, ...patch })
const ids = (list: LegacyApplication[]) => list.map((a) => a.id)

describe('filterLegacyApplications', () => {
  it('sin estrategia de búsqueda solo busca en los datos técnicos (tecnología)', () => {
    expect(filterWith(apps, filters({ search: 'cobol' })).map((a) => a.id)).toEqual(['1'])
    expect(filterWith(apps, filters({ search: 'core bancario' }))).toEqual([])
  })
  it('sin filtros devuelve todo en el mismo orden', () => {
    expect(filterLegacyApplications(apps, filters())).toEqual(apps)
  })

  it('busca por nombre sin distinguir mayúsculas y recorta la búsqueda', () => {
    expect(ids(filterLegacyApplications(apps, filters({ search: '  CORE bancario ' })))).toEqual(['1'])
  })

  it('busca por descripción', () => {
    expect(ids(filterLegacyApplications(apps, filters({ search: 'descripción de nómina' })))).toEqual(['5'])
  })

  it('busca por la etiqueta de la tecnología', () => {
    expect(ids(filterLegacyApplications(apps, filters({ search: 'cobol' })))).toEqual(['1'])
    expect(ids(filterLegacyApplications(apps, filters({ search: 'php 5' })))).toEqual(['6'])
  })

  it('una búsqueda solo con espacios devuelve todo', () => {
    expect(filterLegacyApplications(apps, filters({ search: '   \t ' }))).toHaveLength(apps.length)
  })

  it('trata los metacaracteres de expresiones regulares como texto literal', () => {
    expect(ids(filterLegacyApplications(apps, filters({ search: '(A+B)' })))).toEqual(['1'])
    expect(ids(filterLegacyApplications(apps, filters({ search: '[lote]' })))).toEqual(['1'])
    expect(filterLegacyApplications(apps, filters({ search: '.*' }))).toEqual([])
    expect(filterLegacyApplications(apps, filters({ search: '(' }))).toHaveLength(1)
  })

  it('filtra solo por tecnología, complejidad o criticidad', () => {
    expect(ids(filterLegacyApplications(apps, filters({ technology: 'dotnet35' })))).toEqual(['5'])
    expect(ids(filterLegacyApplications(apps, filters({ complexity: 'low' })))).toEqual(['4', '6'])
    expect(ids(filterLegacyApplications(apps, filters({ criticality: 'high' })))).toEqual(['2', '3'])
  })

  it('combina búsqueda y filtros con AND', () => {
    expect(ids(filterLegacyApplications(apps, filters({ criticality: 'high', complexity: 'high' })))).toEqual(['3'])
    expect(ids(filterLegacyApplications(apps, filters({ search: 'portal', criticality: 'high' })))).toEqual(['2'])
    expect(filterLegacyApplications(apps, filters({ search: 'portal', criticality: 'low' }))).toEqual([])
  })

  it('devuelve lista vacía cuando nada coincide y recupera todo al limpiar', () => {
    const none = filters({ search: 'no existe' })
    expect(filterLegacyApplications(apps, none)).toEqual([])
    expect(filterLegacyApplications(apps, EMPTY_CATALOG_FILTERS)).toEqual(apps)
  })

  it('no modifica la entrada', () => {
    const copy = structuredClone(apps)
    filterLegacyApplications(apps, filters({ search: 'a', complexity: 'low' }))
    expect(apps).toEqual(copy)
  })

  describe('propiedades', () => {
    const filtersArb = fc.record({
      search: fc.string(),
      technology: fc.constantFrom<LegacyTechnology | null>(null, 'cobol-zos', 'java8-spring', 'php5-mysql'),
      complexity: fc.constantFrom<Complexity | null>(null, 'low', 'medium', 'high', 'very-high'),
      criticality: fc.constantFrom<BusinessCriticality | null>(null, 'low', 'medium', 'high', 'mission-critical'),
    })

    it('el resultado es un subconjunto de la entrada', () => {
      fc.assert(
        fc.property(filtersArb, (f) => {
          const result = filterLegacyApplications(apps, f)
          expect(result.every((r) => apps.includes(r))).toBe(true)
        }),
      )
    })

    it('es idempotente', () => {
      fc.assert(
        fc.property(filtersArb, (f) => {
          const once = filterLegacyApplications(apps, f)
          expect(filterLegacyApplications(once, f)).toEqual(once)
        }),
      )
    })

    it('limpiar los filtros devuelve la lista original', () => {
      fc.assert(
        fc.property(filtersArb, (f) => {
          const subset = filterLegacyApplications(apps, f)
          expect(filterLegacyApplications(apps, EMPTY_CATALOG_FILTERS)).toEqual(apps)
          expect(subset.length).toBeLessThanOrEqual(apps.length)
        }),
      )
    })

    it('toda búsqueda sin espacios extremos que es subcadena del nombre incluye esa aplicación', () => {
      fc.assert(
        fc.property(fc.constantFrom(...apps), fc.nat(5), fc.nat(5), (a, s, l) => {
          const text = nameOf(a).slice(s, s + l + 1).trim()
          const result = filterLegacyApplications(apps, filters({ search: text }))
          expect(result).toContain(a)
        }),
      )
    })
  })
})