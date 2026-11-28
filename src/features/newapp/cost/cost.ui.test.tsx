import { act, render, screen, within } from '@/test/render'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, expect, it, vi } from 'vitest'
import { tFor } from '@/test/localeFixtures'
import { calculateCostComparison } from '@/domain/cost'
import type { PricingModel } from '@/domain/cost'
import { architectureFor, TEMPLATE_IDS } from '@/test/architectureFixtures'
import { equalPricingModel } from '@/test/costFixtures'
import { matchMediaMock } from '@/test/matchMedia'
import type { CostComparison, ServiceError, TemplateId } from '@/types'
import { createFormatters } from '@/i18n/formatters'
import { CostCardList } from './CostCardList'
import { CostComparisonSection } from './CostComparisonSection'
import { CostSummaryBanner } from './CostSummaryBanner'
import { CostTable } from './CostTable'
import { signedMoney } from './signedMoney'
import { RegionNotice } from './RegionNotice'
import { UsageProfileSummary } from './UsageProfileSummary'
const esText = tFor('es')
const fmt = createFormatters('es')
/** Los importes con código usan un espacio de no separación; Testing Library normaliza los espacios del DOM. */
const norm = (text: string) => text.replace(/[\u00A0\u202F]/g, ' ')
const formatUsd = (value: number) => fmt.money(value)
const formatUsdWithCode = (value: number) => norm(fmt.moneyWithCode(value))
const formatSignedUsd = (value: number) => signedMoney(fmt, value)
const NO_CHILE_NOTICE = esText('cost.notice.noChileRegion', { region: 'São Paulo (sa-east-1)' })
const SAO_PAULO_LABEL = esText('cost.regionWithSuffix', { name: 'São Paulo (sa-east-1)', suffix: { key: 'cost.regionalAlternative' } })
const VIRGINIA_LABEL = 'US East N. Virginia (us-east-1)'
const USAGE_LABEL_KEYS = ['tier', 'monthlyActiveUsers', 'monthlyApiRequests', 'storageGb', 'dataTransferOutGb', 'databaseStorageGb', 'monthlyAiRequests'] as const

const costFor = (id: TemplateId, pricing?: PricingModel): CostComparison => calculateCostComparison(architectureFor(id), { pricing })
const equalCost = (): CostComparison => {
  const base = costFor('crm')
  const rows = base.rows.map((r) => ({ ...r, amountCents: { 'sa-east-1': r.amountCents['us-east-1'], 'us-east-1': r.amountCents['us-east-1'] }, differenceCents: 0 }))
  const total = rows.reduce((s, r) => s + r.amountCents['us-east-1'], 0)
  const regions = base.regions.map((r) => ({ ...r, totalCents: total, lines: rows.map((row) => ({ serviceId: row.serviceId, amountCents: row.amountCents[r.region.id] })) })) as CostComparison['regions']
  return { ...base, rows, regions, totalDifferenceCents: 0, totalDifferencePercent: 0, cheaperRegion: null }
}
const failure = (overrides: Partial<ServiceError> = {}): ServiceError => ({ code: 'SIMULATED_FAILURE', retryable: true, ...overrides })
/** Convierte "1.234,56" en centavos. */
const cents = (text: string): number => Math.round(Number(text.replace(/\./g, '').replace(',', '.').replace(/[^\d.]/g, '')) * 100)

describe('RegionNotice (8.4)', () => {
  it('muestra ambos avisos con el texto exacto', () => {
    render(<RegionNotice />)
    expect(screen.getByText(NO_CHILE_NOTICE)).toBeVisible()
    expect(screen.getByText(esText('cost.notice.illustrative'))).toBeVisible()
    expect(NO_CHILE_NOTICE).toBe('AWS no tiene una región en Chile. São Paulo (sa-east-1) se muestra como alternativa regional para Chile.')
    expect(esText('cost.notice.illustrative')).toBe('Todos los precios son estimaciones simuladas e ilustrativas en USD y no corresponden a precios oficiales de AWS.')
  })
})

describe('UsageProfileSummary (8.4)', () => {
  it('lista el perfil supuesto con separadores de miles', () => {
    const cost = costFor('crm')
    render(<UsageProfileSummary usageProfile={cost.usageProfile} />)
    const region = screen.getByRole('region', { name: esText('cost.usageProfileTitle') })
    expect(within(region).getByText('1.500.000')).toBeInTheDocument()
    expect(within(region).getByText(esText('cost.tiers.medium'))).toBeInTheDocument()
    expect(region.querySelectorAll('dt')).toHaveLength(7)
    USAGE_LABEL_KEYS.forEach((key) => expect(within(region).getByText(esText(`cost.usageLabels.${key}`))).toBeInTheDocument())
  })
})

describe('CostSummaryBanner (8.4)', () => {
  it('usa las etiquetas exactas de región y marca N. Virginia como más económica con texto', () => {
    const cost = costFor('crm')
    const { container } = render(<CostSummaryBanner cost={cost} />)
    expect(screen.getByText(SAO_PAULO_LABEL)).toBeInTheDocument()
    expect(screen.getByText(VIRGINIA_LABEL)).toBeInTheDocument()
    expect(screen.getAllByText(esText('cost.cheaperBadge'))).toHaveLength(1)
    expect(container.querySelector('[data-region="us-east-1"]')?.textContent).toContain(esText('cost.cheaperBadge'))
    expect(container.querySelector('[data-region="sa-east-1"]')?.textContent).not.toContain(esText('cost.cheaperBadge'))
    expect(screen.queryByText(esText('cost.equalCost'))).toBeNull()
  })

  it('muestra los totales y la diferencia en USD y porcentaje', () => {
    const cost = costFor('crm')
    render(<CostSummaryBanner cost={cost} />)
    expect(screen.getByText(formatUsdWithCode(cost.regions[0].totalCents))).toBeInTheDocument()
    expect(screen.getByText(formatUsdWithCode(cost.regions[1].totalCents))).toBeInTheDocument()
    const expected = norm(esText('cost.differenceValue', { amount: fmt.moneyWithCode(cost.totalDifferenceCents), percent: fmt.percent(cost.totalDifferencePercent, { fractionDigits: 1 }) }))
    expect(screen.getByText(expected)).toBeInTheDocument()
    expect(expected).toMatch(/USD/)
    expect(expected).toMatch(/%/)
  })

  it('con costos iguales muestra el mensaje y no resalta ninguna región', () => {
    const { container } = render(<CostSummaryBanner cost={equalCost()} />)
    expect(screen.getByText(esText('cost.equalCost'))).toBeInTheDocument()
    expect(screen.queryByText(esText('cost.cheaperBadge'))).toBeNull()
    expect(container.querySelector('[data-cheaper]')).toBeNull()
    expect(screen.queryByText(esText('cost.differenceLabel') + ':')).toBeNull()
  })

  it('con São Paulo más económica la insignia aparece en São Paulo', () => {
    const base = costFor('crm')
    const flipped: CostComparison = { ...base, cheaperRegion: 'sa-east-1' }
    const { container } = render(<CostSummaryBanner cost={flipped} />)
    expect(container.querySelector('[data-region="sa-east-1"]')?.textContent).toContain(esText('cost.cheaperBadge'))
  })

  it('ningún elemento etiqueta una región como región de Chile', () => {
    const { container } = render(
      <>
        <RegionNotice />
        <CostSummaryBanner cost={costFor('crm')} />
      </>,
    )
    const chile = [...container.querySelectorAll('*')].filter((el) => el.children.length === 0 && /Chile/.test(el.textContent ?? ''))
    // Solo el aviso y la etiqueta de São Paulo ("alternativa regional para Chile") mencionan Chile.
    chile.forEach((el) => expect(el.textContent).toMatch(/alternativa regional para Chile/))
    expect(screen.getByText(VIRGINIA_LABEL).textContent).not.toMatch(/Chile/)
  })
})

describe('CostTable (8.5)', () => {
  it('muestra el costo por servicio en ambas regiones, la diferencia y el código USD en los encabezados', () => {
    const cost = costFor('crm')
    render(<CostTable cost={cost} />)
    const table = screen.getByRole('table', { name: esText('cost.tableCaption') })
    const headers = within(table).getAllByRole('columnheader').map((h) => h.textContent)
    expect(headers).toEqual([esText('cost.columns.service'), esText('cost.columns.regionUsd', { region: 'São Paulo' }), esText('cost.columns.regionUsd', { region: 'N. Virginia' }), esText('cost.columns.difference')])
    headers.slice(1).forEach((h) => expect(h).toMatch(/USD/))
    cost.rows.forEach((row) => {
      const tr = table.querySelector(`tr[data-service="${row.serviceId}"]`)
      const cells = [...(tr?.querySelectorAll('td') ?? [])].map((td) => td.textContent)
      expect(within(tr as HTMLElement).getByRole('rowheader')).toHaveTextContent(row.serviceName)
      expect(cells).toEqual([formatUsd(row.amountCents['sa-east-1']), formatUsd(row.amountCents['us-east-1']), formatSignedUsd(row.differenceCents)])
    })
  })

  it.each(TEMPLATE_IDS)('plantilla %s: el total mostrado es la suma de las filas mostradas', (id) => {
    const cost = costFor(id)
    const { container } = render(<CostTable cost={cost} />)
    const col = (index: number, scope: string) => [...container.querySelectorAll(`${scope} tr`)].map((tr) => tr.querySelectorAll('td')[index]?.textContent ?? '')
    for (const index of [0, 1]) {
      const rows = col(index, 'tbody').map(cents)
      const total = cents(col(index, 'tfoot')[0] ?? '')
      expect(rows.reduce((a, b) => a + b, 0)).toBe(total)
    }
  })

  it('la fila de totales etiqueta el total mensual y la primera columna es fija', () => {
    const { container } = render(<CostTable cost={costFor('inventory')} />)
    expect(container.querySelector('tfoot th')).toHaveTextContent(esText('cost.totalLabel'))
    container.querySelectorAll('tbody th, thead th:first-child, tfoot th').forEach((th) => expect(th.className).toContain('sticky'))
    expect(screen.getByTestId('cost-table-scroll').className).toContain('overflow-x-auto')
  })

  it('formatea con dos decimales y separador de miles', () => {
    const base = costFor('customer-service')
    const cost = calculateCostComparison(architectureFor('customer-service'), { usageProfile: { ...base.usageProfile, monthlyAiRequests: 5_000_000 } })
    const { container } = render(<CostTable cost={cost} />)
    container.querySelectorAll('td').forEach((td) => expect(td.textContent).toMatch(/^[+−]?\d{1,3}(\.\d{3})*,\d{2}$/))
    expect(container.textContent).toMatch(/\d\.\d{3},\d{2}/)
  })

  it('sin violaciones axe', async () => {
    const { container } = render(<CostTable cost={costFor('crm')} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('CostCardList (8.5)', () => {
  it('muestra una tarjeta por servicio con ambas regiones, la diferencia y el total', () => {
    const cost = costFor('documents')
    const { container } = render(<CostCardList cost={cost} />)
    cost.rows.forEach((row) => {
      const card = container.querySelector(`li[data-service="${row.serviceId}"]`) as HTMLElement
      expect(card).toHaveTextContent(row.serviceName)
      expect(card).toHaveTextContent(formatUsdWithCode(row.amountCents['sa-east-1']))
      expect(card).toHaveTextContent(formatUsdWithCode(row.amountCents['us-east-1']))
      expect(card).toHaveTextContent(`${formatSignedUsd(row.differenceCents)} USD`)
    })
    const total = container.querySelector('li[data-total]') as HTMLElement
    expect(total).toHaveTextContent(formatUsdWithCode(cost.regions[0].totalCents))
    expect(total).toHaveTextContent(formatUsdWithCode(cost.regions[1].totalCents))
  })

  it('el total mostrado es la suma de las tarjetas mostradas', () => {
    const cost = costFor('crm')
    const { container } = render(<CostCardList cost={cost} />)
    const values = (el: Element) => [...el.querySelectorAll('dd')].map((dd) => cents(dd.textContent ?? ''))
    const cards = [...container.querySelectorAll('li[data-service]')].map(values)
    const total = values(container.querySelector('li[data-total]') as Element)
    expect(cards.reduce((s, v) => s + (v[0] ?? 0), 0)).toBe(total[0])
    expect(cards.reduce((s, v) => s + (v[1] ?? 0), 0)).toBe(total[1])
  })

  it('sin violaciones axe', async () => {
    const { container } = render(<CostCardList cost={costFor('crm')} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('signedMoney (antes formatSignedUsd)', () => {
  it('formatea cero, positivos y negativos con aritmética entera', () => {
    expect(formatSignedUsd(0)).toBe('0,00')
    expect(formatSignedUsd(123456)).toBe('+1.234,56')
    expect(formatSignedUsd(-5)).toBe('\u22120,05')
  })
})

describe('CostComparisonSection (8.6)', () => {
  it('muestra el esqueleto de carga con avisos visibles', () => {
    matchMediaMock(1280)
    render(<CostComparisonSection loading />)
    screen.getAllByRole('status').forEach((el) => expect(el).toHaveAttribute('aria-busy', 'true'))
    expect(screen.getAllByText(esText('cost.loading')).length).toBeGreaterThan(0)
    expect(screen.getByText(esText('cost.notice.illustrative'))).toBeInTheDocument()
    expect(screen.queryByRole('table')).toBeNull()
  })

  it('muestra el error con reintento', async () => {
    matchMediaMock(1280)
    const onRetry = vi.fn()
    render(<CostComparisonSection error={failure()} onRetry={onRetry} />)
    expect(screen.getByRole('alert')).toHaveTextContent(esText('errors.service.SIMULATED_FAILURE'))
    await userEvent.click(screen.getByRole('button', { name: esText('common.actions.retry') }))
    expect(onRetry).toHaveBeenCalledTimes(1)
    expect(screen.getByText(NO_CHILE_NOTICE)).toBeInTheDocument()
  })

  it('no ofrece reintento si el error no es reintentable', () => {
    matchMediaMock(1280)
    render(<CostComparisonSection error={failure({ code: 'VALIDATION', retryable: false })} onRetry={vi.fn()} />)
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('muestra un estado vacío sin datos', () => {
    matchMediaMock(1280)
    render(<CostComparisonSection />)
    expect(screen.getByText(esText('cost.empty'))).toBeInTheDocument()
  })

  it('en escritorio usa la tabla y el texto exigido por el design 12.3 está en el DOM', () => {
    matchMediaMock(1280)
    const { container } = render(<CostComparisonSection cost={costFor('crm')} />)
    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(container.querySelector('li[data-total]')).toBeNull()
    const text = container.textContent ?? ''
    expect(text).toContain('São Paulo (sa-east-1) — alternativa regional para Chile')
    expect(text).toContain('US East N. Virginia (us-east-1)')
    expect(text).toContain('AWS no tiene una región en Chile. São Paulo (sa-east-1) se muestra como alternativa regional para Chile.')
    expect(text).toContain('Todos los precios son estimaciones simuladas e ilustrativas en USD y no corresponden a precios oficiales de AWS.')
    expect(text).toContain(esText('cost.usageProfileTitle'))
    expect(text).toContain(esText('cost.cheaperBadge'))
  })

  it('en tablet (768 px) usa la tabla y en móvil (767 px) usa tarjetas, sin tabla', () => {
    const controller = matchMediaMock(768)
    const { container } = render(<CostComparisonSection cost={costFor('crm')} />)
    expect(screen.getByRole('table')).toBeInTheDocument()
    act(() => controller.setWidth(767))
    expect(screen.queryByRole('table')).toBeNull()
    expect(container.querySelector('li[data-total]')).not.toBeNull()
  })

  it('en móvil el nombre de cada servicio está visible en su tarjeta', () => {
    matchMediaMock(375)
    const cost = costFor('crm')
    render(<CostComparisonSection cost={cost} />)
    cost.rows.forEach((row) => expect(screen.getByText(row.serviceName)).toBeInTheDocument())
  })

  it('con costos iguales muestra el mensaje y ninguna región resaltada', () => {
    matchMediaMock(1280)
    const { container } = render(<CostComparisonSection cost={equalCost()} />)
    expect(screen.getByText(esText('cost.equalCost'))).toBeInTheDocument()
    expect(screen.queryByText(esText('cost.cheaperBadge'))).toBeNull()
    expect(container.querySelector('[data-cheaper]')).toBeNull()
  })

  it('con precios inyectados idénticos el cálculo real también produce el caso igual', () => {
    matchMediaMock(1280)
    render(<CostComparisonSection cost={costFor('crm', equalPricingModel())} />)
    expect(screen.getByText(esText('cost.equalCost'))).toBeInTheDocument()
  })

  it.each([1280, 375])('sin violaciones axe a %s px', async (width) => {
    matchMediaMock(width)
    const { container } = render(<CostComparisonSection cost={costFor('documents')} />)
    expect(await axe(container)).toHaveNoViolations()
  })

  it.each(['loading', 'error', 'empty'] as const)('sin violaciones axe en estado %s', async (state) => {
    matchMediaMock(1280)
    const { container } = render(<CostComparisonSection loading={state === 'loading'} error={state === 'error' ? failure() : null} onRetry={() => {}} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
