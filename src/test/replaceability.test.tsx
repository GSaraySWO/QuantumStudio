import { screen } from '@/test/render'
import { describe, expect, it } from 'vitest'
import type { Services } from '@/services/contracts'
import type { LegacyApplication, ServiceError } from '@/types'
import { renderWithProviders } from './renderWithProviders'
import { ServicesConsumer } from './ServicesConsumer'
import { tFor } from './localeFixtures'

// Sin importar ningún módulo mock: el consumidor y el renderizador se leen como texto.
const sources = import.meta.glob(['./ServicesConsumer.tsx', './renderWithProviders.tsx'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>

/** El sustituto devuelve solo claves e ids: el texto lo resuelve la presentación en el idioma activo (Req 25.13). */
const app = (id: string, nameKey: LegacyApplication['nameKey']): LegacyApplication => ({
  id,
  nameKey,
  descriptionKey: nameKey,
  technology: 'dotnet35',
  version: '1',
  ageYears: 1,
  complexity: 'low',
  criticality: 'low',
})

function stubServices(overrides: { apps?: LegacyApplication[]; error?: ServiceError } = {}): Services {
  const unused = () => Promise.reject(new Error('no se usa en esta prueba'))
  return {
    modernization: {
      listLegacyApplications: () => (overrides.error ? Promise.reject(overrides.error) : Promise.resolve(overrides.apps ?? [])),
      runAssessment: unused,
    },
    applicationGeneration: {
      listTemplates: () => Promise.resolve([]),
      runGeneration: unused,
      generateApplication: unused,
      generateArchitecture: unused,
    },
    report: { getReportMetadata: unused },
    costEstimation: { estimateRegionalCosts: unused },
  }
}

describe('sustitución de servicios (9.8)', () => {
  it('el consumidor funciona con un contenedor Services de prueba', async () => {
    renderWithProviders(<ServicesConsumer />, {
      services: stubServices({ apps: [app('1', 'modernization.catalog.apps.legacy-01.name'), app('2', 'modernization.catalog.apps.legacy-02.name')] }),
    })
    expect(screen.getByText('Cargando…')).toBeInTheDocument()
    expect(await screen.findByText(tFor('es')('modernization.catalog.apps.legacy-01.name'))).toBeInTheDocument()
    expect(screen.getByText(tFor('es')('modernization.catalog.apps.legacy-02.name'))).toBeInTheDocument()
    expect(screen.getByTestId('template-count')).toHaveTextContent('0')
  })

  it('muestra el error tipado de un servicio sustituto', async () => {
    const error: ServiceError = { code: 'NETWORK', retryable: true }
    renderWithProviders(<ServicesConsumer />, { services: stubServices({ error }) })
    expect(await screen.findByText(tFor('es')('errors.service.NETWORK'))).toBeInTheDocument()
  })

  it('ni el consumidor ni el renderizador de pruebas importan módulos mock', () => {
    expect(Object.keys(sources)).toHaveLength(2)
    for (const [file, text] of Object.entries(sources)) {
      const imports = [...text.matchAll(/from\s+'([^']+)'/g)].map((m) => m[1] ?? '')
      imports.forEach((spec) => expect(spec, file).not.toMatch(/\/mocks?(\/|$)|services\/registry|services\/mock/))
    }
  })
})
