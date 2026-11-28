import { render, screen, within } from '@/test/render'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { describe, expect, it, vi } from 'vitest'
import { tFor } from '@/test/localeFixtures'
import { generateArchitecture } from '@/domain/architecture'
import { matchMediaMock } from '@/test/matchMedia'
import type { ServiceError } from '@/types'
import { ArchitectureSection } from './ArchitectureSection'
import { DiagramLegend } from './DiagramLegend'
const esText = tFor('es')

const crm = () => generateArchitecture({ kind: 'template', templateId: 'crm' })
const documents = () => generateArchitecture({ kind: 'template', templateId: 'documents' })
const failure = (overrides: Partial<ServiceError> = {}): ServiceError => ({
  code: 'SIMULATED_FAILURE',
  retryable: true,
  ...overrides,
})

describe('DiagramLegend (7.7)', () => {
  it('distingue los tipos por estilo de línea y nombre, no solo por color', () => {
    const { container } = render(<DiagramLegend />)
    const items = [...container.querySelectorAll('li[data-kind]')]
    expect(items).toHaveLength(5)
    const dashes = items.map((li) => li.querySelector('path')?.getAttribute('stroke-dasharray') ?? 'sólida')
    // Las cinco muestras (contando la línea doble) son visualmente distintas.
    const signatures = items.map((li, i) => `${dashes[i]}|${li.querySelectorAll('path').length}|${li.querySelector('path')?.getAttribute('stroke-width')}`)
    expect(new Set(signatures).size).toBe(5)
    items.forEach((li) => expect(li.textContent).toMatch(/línea/))
    expect(screen.getByText(esText('architecture.legendNumbers'))).toBeInTheDocument()
  })

  it('muestra solo los tipos indicados', () => {
    const { container } = render(<DiagramLegend kinds={['content', 'ai']} />)
    expect([...container.querySelectorAll('li[data-kind]')].map((li) => li.getAttribute('data-kind'))).toEqual(['content', 'ai'])
  })
})

describe('ArchitectureSection (7.7)', () => {
  it('lista los servicios con su capa y su responsabilidad', () => {
    matchMediaMock(1280)
    const architecture = crm()
    render(<ArchitectureSection architecture={architecture} />)
    const list = screen.getByRole('region', { name: esText('architecture.servicesTitle') })
    const items = within(list).getAllByRole('listitem')
    expect(items).toHaveLength(architecture.services.length)
    architecture.services.forEach((service) => {
      const item = list.querySelector(`[data-service="${service.id}"]`)
      expect(item?.textContent).toContain(service.name)
      expect(item?.textContent).toContain(esText.message(service.responsibility))
      const layer = architecture.layers.find((l) => l.id === service.layer)
      expect(item?.textContent).toContain(layer ? esText(layer.titleKey) : 'capa inexistente')
    })
  })

  it('la lista de conexiones coincide con las conexiones del diagrama', () => {
    matchMediaMock(1280)
    const architecture = documents()
    const { container } = render(<ArchitectureSection architecture={architecture} />)
    const listItems = within(screen.getByRole('region', { name: esText('architecture.connectionsTitle') })).getAllByRole('listitem')
    const edgeTitles = [...container.querySelectorAll('svg g[data-connection] > title')].map((t) => t.textContent)
    expect(listItems.map((li) => li.textContent)).toEqual(edgeTitles)
    expect(listItems[0]?.textContent).toBe('1. Usuarios → Amazon CloudFront: Solicitudes HTTPS')
    expect(listItems).toHaveLength(architecture.connections.length)
  })

  it('muestra el aviso de propuesta simulada, no de diseño validado', () => {
    matchMediaMock(1280)
    render(<ArchitectureSection architecture={crm()} />)
    expect(screen.getByRole('note')).toHaveTextContent('Propuesta generada por una simulación. No es un diseño validado.')
  })

  it('explica por qué se incluyeron los servicios condicionales', () => {
    matchMediaMock(1280)
    render(<ArchitectureSection architecture={crm()} />)
    expect(screen.getByText(/Se incluye Amazon Cognito/)).toBeInTheDocument()
    expect(screen.getByText(/Se incluye Amazon Bedrock/)).toBeInTheDocument()
  })

  it('muestra el estado de carga con esqueleto accesible', () => {
    matchMediaMock(1280)
    render(<ArchitectureSection loading />)
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true')
    expect(screen.getByText(esText('architecture.loading'))).toBeInTheDocument()
    expect(screen.queryByRole('img')).toBeNull()
  })

  it('muestra el error con la acción de reintento', async () => {
    matchMediaMock(1280)
    const onRetry = vi.fn()
    render(<ArchitectureSection error={failure()} onRetry={onRetry} />)
    expect(screen.getByRole('alert')).toHaveTextContent(esText('errors.service.SIMULATED_FAILURE'))
    await userEvent.click(screen.getByRole('button', { name: esText('common.actions.retry') }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('no ofrece reintento cuando el error no es reintentable', () => {
    matchMediaMock(1280)
    render(<ArchitectureSection error={failure({ code: 'VALIDATION', retryable: false })} onRetry={vi.fn()} />)
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('muestra un estado vacío sin datos', () => {
    matchMediaMock(1280)
    render(<ArchitectureSection />)
    expect(screen.getByRole('status')).toHaveTextContent(esText('architecture.empty'))
  })

  it.each([1280, 375])('sin violaciones axe a %s px', async (width) => {
    matchMediaMock(width)
    const { container } = render(<ArchitectureSection architecture={documents()} />)
    expect(await axe(container)).toHaveNoViolations()
  })

  it.each(['loading', 'error', 'empty'] as const)('sin violaciones axe en estado %s', async (state) => {
    matchMediaMock(1280)
    const { container } = render(
      <ArchitectureSection loading={state === 'loading'} error={state === 'error' ? failure() : null} onRetry={() => {}} />,
    )
    expect(await axe(container)).toHaveNoViolations()
  })
})
