import { render, screen, within } from '@/test/render'
import userEvent from '@testing-library/user-event'
import { tFor } from '@/test/localeFixtures'
import { EMPTY_CATALOG_FILTERS } from '@/domain/catalog/filterLegacyApplications'
import { matchMediaMock } from '@/test/matchMedia'
import { testAppDescription, testAppName, testLegacyApps } from '@/test/legacyFixtures'
import { technologyLabels } from '@/domain/catalog/technologies'
import type { LegacyApplication } from '@/types'
import type { LegacyCatalog } from '../hooks/useLegacyCatalog'
import { LegacyCatalogView } from './LegacyCatalogView'
const esText = tFor('es')

const longApp: LegacyApplication = {
  ...testLegacyApps[0]!,
  id: 'long',
  nameKey: 'modernization.catalog.apps.legacy-15.name',
}

function catalog(overrides: Partial<LegacyCatalog> = {}): LegacyCatalog {
  return {
    status: 'success',
    error: null,
    reload: vi.fn(),
    apps: testLegacyApps,
    visibleApps: testLegacyApps,
    filters: EMPTY_CATALOG_FILTERS,
    setFilters: vi.fn(),
    clearFilters: vi.fn(),
    selected: null,
    select: vi.fn(),
    selectedHidden: false,
    ...overrides,
  }
}

describe('LegacyCatalogView', () => {
  it('en móvil muestra tarjetas con los siete campos y permite seleccionar', async () => {
    matchMediaMock(375)
    const select = vi.fn()
    render(<LegacyCatalogView catalog={catalog({ select })} />)
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    const radios = screen.getAllByRole('radio')
    expect(radios).toHaveLength(3)
    const first = testLegacyApps[0]!
    const group = screen.getByRole('radiogroup', { name: esText('modernization.catalog.listLabel') })
    expect(within(group).getByText(testAppName(first))).toBeInTheDocument()
    expect(within(group).getByText(testAppDescription(first))).toBeInTheDocument()
    expect(within(group).getByText(technologyLabels[first.technology])).toBeInTheDocument()
    expect(within(group).getByText(new RegExp(`Versión ${first.version}`))).toBeInTheDocument()
    expect(within(group).getByText(esText('modernization.catalog.ageYears', { count: first.ageYears }))).toBeInTheDocument()
    expect(within(group).getByText(esText(`modernization.complexity.${first.complexity}`))).toBeInTheDocument()
    expect(within(group).getAllByText(esText(`modernization.criticality.${first.criticality}`)).length).toBeGreaterThan(0)
    await userEvent.click(radios[1]!)
    expect(select).toHaveBeenCalledWith(testLegacyApps[1])
  })

  it('en escritorio muestra una tabla semántica con las ocho columnas', () => {
    matchMediaMock(1280)
    render(<LegacyCatalogView catalog={catalog({ selected: testLegacyApps[1]! })} />)
    const table = screen.getByRole('table', { name: esText('modernization.catalog.listLabel') })
    expect(within(table).getAllByRole('columnheader')).toHaveLength(8)
    expect(within(table).getAllByRole('radio')).toHaveLength(3)
    expect(within(table).getAllByRole('radio').filter((radio) => (radio as HTMLInputElement).checked)).toHaveLength(1)
  })

  it('muestra el aviso cuando los filtros ocultan la selección', () => {
    matchMediaMock(375)
    render(<LegacyCatalogView catalog={catalog({ selected: testLegacyApps[0]!, selectedHidden: true, visibleApps: [] })} />)
    expect(screen.getByText(esText('modernization.catalog.hiddenNotice'))).toBeInTheDocument()
    expect(screen.getByText(esText('modernization.catalog.emptyTitle'))).toBeInTheDocument()
  })

  it('el estado vacío ofrece limpiar los filtros', async () => {
    matchMediaMock(375)
    const clearFilters = vi.fn()
    render(<LegacyCatalogView catalog={catalog({ visibleApps: [], clearFilters, filters: { ...EMPTY_CATALOG_FILTERS, search: 'x' } })} />)
    const buttons = screen.getAllByRole('button', { name: esText('modernization.catalog.clearFilters') })
    await userEvent.click(buttons[buttons.length - 1]!)
    expect(clearFilters).toHaveBeenCalled()
  })

  it('el error ofrece reintentar y la carga muestra una región ocupada', async () => {
    matchMediaMock(375)
    const reload = vi.fn()
    const { rerender } = render(
      <LegacyCatalogView catalog={catalog({ status: 'error', error: { code: 'NETWORK', retryable: true }, reload })} />,
    )
    await userEvent.click(screen.getByRole('button', { name: esText('common.actions.retry') }))
    expect(reload).toHaveBeenCalled()
    rerender(<LegacyCatalogView catalog={catalog({ status: 'loading' })} />)
    expect(screen.getByRole('status', { busy: true })).toBeInTheDocument()
  })

  it('los nombres largos se muestran completos', () => {
    matchMediaMock(375)
    render(<LegacyCatalogView catalog={catalog({ apps: [longApp], visibleApps: [longApp] })} />)
    expect(screen.getByText(testAppName(longApp))).toBeInTheDocument()
  })

  it('el panel de filtros en móvil muestra el número de filtros activos', () => {
    matchMediaMock(375)
    render(<LegacyCatalogView catalog={catalog({ filters: { ...EMPTY_CATALOG_FILTERS, technology: 'cobol-zos', complexity: 'high' } })} />)
    expect(screen.getByRole('button', { name: new RegExp(esText('modernization.catalog.filtersButton')) })).toBeInTheDocument()
    expect(screen.getByLabelText(esText('modernization.catalog.filtersButtonCount', { count: 2 }))).toBeInTheDocument()
  })
})
