import { render } from '@/test/render'
import { axe } from 'vitest-axe'
import { describe, expect, it } from 'vitest'
import { generateArchitecture } from '@/domain/architecture'
import { matchMediaMock } from '@/test/matchMedia'
import type { ApplicationSource, TemplateId } from '@/types'
import { tFor } from '@/test/localeFixtures'
import { ArchitectureDiagram, wrapLabel } from './ArchitectureDiagram'
import { architectureDiagramTitle, architectureTextAlternative } from './architectureText'

const t = tFor('es')

const TEMPLATE_IDS: TemplateId[] = ['crm', 'inventory', 'employees', 'expenses', 'sales-dashboard', 'documents', 'projects', 'customer-service']
const SOURCES: [string, ApplicationSource][] = [
  ...TEMPLATE_IDS.map((id): [string, ApplicationSource] => [id, { kind: 'template', templateId: id }]),
  [
    'custom',
    {
      kind: 'custom',
      requirements: {
        name: 'Portal <Beta> & "Cía"',
        description: 'Una descripción suficientemente larga.',
        domain: 'retail',
        objectives: ['Reducir tiempos de atención'],
        features: ['Chatbot de ayuda', 'Adjuntar documentos'],
        userTypes: ['Cliente', 'Agente'],
      },
    },
  ],
]

function renderDiagram(source: ApplicationSource, width: number) {
  matchMediaMock(width)
  const architecture = generateArchitecture(source)
  const utils = render(<ArchitectureDiagram architecture={architecture} />)
  const svg = utils.container.querySelector('svg[role="img"]')
  if (!svg) throw new Error('No se renderizó el SVG del diagrama')
  return { ...utils, architecture, svg }
}

describe('ArchitectureDiagram (7.6)', () => {
  it.each(SOURCES)('%s (escritorio): nodos, conexiones y alternativa textual', (_name, source) => {
    const { architecture, svg } = renderDiagram(source, 1280)
    expect(svg.closest('[data-mode]')).toHaveAttribute('data-mode', 'desktop')
    for (const service of architecture.services) {
      const node = svg.querySelector(`[data-node="${service.id}"]`)
      expect(node?.textContent).toContain(service.name)
    }
    expect(svg.querySelector('[data-node="users"]')?.textContent).toContain('Usuarios')
    for (const connection of architecture.connections) {
      const group = svg.querySelector(`g[data-connection="${connection.id}"]`)
      expect(group?.querySelector('title')?.textContent).toContain(t(connection.labelKey))
      expect(group?.querySelector('path[marker-end]')).not.toBeNull() // punta de flecha: la conexión tiene dirección
      const label = svg.querySelector(`[data-label-for="${connection.id}"]`)
      expect(label?.textContent).toContain(String(connection.order))
    }
    // Texto alternativo: lista los servicios y las relaciones.
    const description = architectureTextAlternative(t, architecture)
    expect(svg).toHaveAccessibleDescription(description)
    architecture.services.forEach((s) => expect(description).toContain(s.name))
    architecture.connections.forEach((c) => expect(description).toContain(t(c.labelKey)))
    expect(svg).toHaveAccessibleName(`Diagrama de arquitectura de ${t.text(architecture.applicationName)}`)
    expect(svg).toHaveAccessibleName(architectureDiagramTitle(t, architecture))
  })

  it('las etiquetas de conexión completas aparecen como texto visible en escritorio', () => {
    const { architecture, svg } = renderDiagram({ kind: 'template', templateId: 'crm' }, 1280)
    const text = (svg.textContent ?? '').replace(/\s+/g, '')
    architecture.connections.forEach((c) => expect(text).toContain(t(c.labelKey).replace(/\s+/g, '')))
  })

  it.each(SOURCES)('%s (móvil): diseño apilado de 320 px con todos los nodos dentro del viewBox', (_name, source) => {
    const { architecture, svg, container } = renderDiagram(source, 375)
    expect(container.querySelector('[data-mode]')).toHaveAttribute('data-mode', 'mobile')
    const [, , width, height] = (svg.getAttribute('viewBox') ?? '').split(' ').map(Number)
    expect(width).toBe(320)
    const nodes = [...svg.querySelectorAll('[data-node]')]
    expect(nodes).toHaveLength(architecture.services.length + 1)
    const xs = new Set<number>()
    nodes.forEach((node) => {
      const [x, y] = /translate\((-?\d+) (-?\d+)\)/.exec(node.getAttribute('transform') ?? '')?.slice(1).map(Number) ?? [NaN, NaN]
      xs.add(x as number)
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x as number).toBeLessThan(width as number)
      expect(y as number).toBeLessThan(height as number)
    })
    expect(xs.size).toBe(1)
    architecture.connections.forEach((c) => {
      expect(svg.querySelector(`g[data-connection="${c.id}"] title`)?.textContent).toContain(t(c.labelKey))
    })
  })

  it('el viewBox de escritorio contiene todos los nodos', () => {
    const { svg } = renderDiagram({ kind: 'template', templateId: 'documents' }, 1280)
    const [, , width, height] = (svg.getAttribute('viewBox') ?? '').split(' ').map(Number)
    svg.querySelectorAll('[data-node]').forEach((node) => {
      const [x, y] = /translate\((-?\d+) (-?\d+)\)/.exec(node.getAttribute('transform') ?? '')?.slice(1).map(Number) ?? [NaN, NaN]
      const rect = node.querySelector('rect')
      expect((x as number) + Number(rect?.getAttribute('width'))).toBeLessThanOrEqual(width as number)
      expect((y as number) + Number(rect?.getAttribute('height'))).toBeLessThanOrEqual(height as number)
    })
  })

  it('no usa recursos externos ni imágenes', () => {
    const { container } = renderDiagram({ kind: 'template', templateId: 'crm' }, 1280)
    const html = container.innerHTML.replace(/ xmlns="[^"]*"/g, '') // el espacio de nombres SVG no es un recurso de red
    expect(container.querySelector('image, foreignObject, script, use')).toBeNull()
    expect(html).not.toMatch(/https?:\/\//)
    expect(html).not.toMatch(/\bhref=/)
    expect(html).not.toMatch(/url\((?!#)/)
  })

  it('el nombre de aplicación con marcado se muestra como texto, sin inyectar elementos', () => {
    const { container } = renderDiagram(SOURCES[SOURCES.length - 1]![1], 1280)
    expect(container.querySelector('beta')).toBeNull()
    expect(container.querySelector('svg title')?.textContent).toContain('Portal <Beta> & "Cía"')
  })

  it('cambia de diseño al cruzar 768 px', () => {
    const controller = matchMediaMock(767)
    const architecture = generateArchitecture({ kind: 'template', templateId: 'crm' })
    const { container, rerender } = render(<ArchitectureDiagram architecture={architecture} />)
    expect(container.querySelector('[data-mode]')).toHaveAttribute('data-mode', 'mobile')
    controller.setWidth(768)
    rerender(<ArchitectureDiagram architecture={architecture} />)
    expect(container.querySelector('[data-mode]')).toHaveAttribute('data-mode', 'desktop')
  })

  it.each([1280, 375])('sin violaciones axe a %s px', async (width) => {
    const { container } = renderDiagram({ kind: 'template', templateId: 'documents' }, width)
    expect(await axe(container)).toHaveNoViolations()
  })
})

describe('wrapLabel', () => {
  it('divide por palabras sin superar el máximo', () => {
    expect(wrapLabel('Invoca la lógica de negocio', 15)).toEqual(['Invoca la', 'lógica de', 'negocio'])
  })
  it('conserva palabras más largas que el máximo y tolera texto vacío', () => {
    expect(wrapLabel('Superlongpalabraunica', 5)).toEqual(['Superlongpalabraunica'])
    expect(wrapLabel('', 5)).toEqual([])
  })
})
