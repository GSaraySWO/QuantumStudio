/** Suite del módulo de arquitectura (tareas 7.2 a 7.5): plantillas, personalizados y propiedades. */
import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { expectKeysResolveInAllLocales, tFor } from '@/test/localeFixtures'
import { templateArchitectureProfiles } from '@/mocks/data/templateArchitectureProfiles'
import type { ApplicationSource, ArchitectureDefinition, BusinessDomainId, CustomRequirements, TemplateId } from '@/types'
import { buildConnections } from './buildConnections'
import { deriveTraits } from './deriveTraits'
import { generateArchitecture } from './generateArchitecture'
import { DESKTOP_NODE, layoutDiagram, MOBILE_WIDTH } from './layoutDiagram'
import { selectServices } from './selectServices'

const TEMPLATE_IDS = Object.keys(templateArchitectureProfiles) as TemplateId[]
const DOMAINS: BusinessDomainId[] = ['finance', 'insurance', 'health', 'retail', 'logistics', 'manufacturing', 'education', 'human-resources', 'professional-services', 'public-sector', 'telecom', 'other']
const es = tFor('es')
/** Alternativa de texto resuelta en es, igual que la compone la presentación (design 20.1). */
const textOf = (architecture: ArchitectureDefinition) =>
  [
    es.message(architecture.textDescription.intro),
    architecture.textDescription.services.join(', '),
    architecture.textDescription.connections.map((connection) => es.message(connection)).join('; '),
  ].join(' ')

const custom = (overrides: Partial<CustomRequirements> = {}): ApplicationSource => ({
  kind: 'custom',
  requirements: {
    name: 'Mi Aplicación',
    description: 'Una descripción suficientemente larga para ser válida.',
    domain: 'finance',
    objectives: ['Mejorar la operación diaria'],
    features: ['Listado de registros'],
    userTypes: ['Analista'],
    ...overrides,
  },
})
const template = (templateId: TemplateId): ApplicationSource => ({ kind: 'template', templateId })
const ids = (architecture: ArchitectureDefinition) => architecture.services.map((s) => s.id)

const DATABASE_BY_TEMPLATE: Record<TemplateId, 'rds' | 'dynamodb'> = {
  crm: 'rds',
  inventory: 'rds',
  employees: 'rds',
  expenses: 'rds',
  'sales-dashboard': 'dynamodb',
  documents: 'dynamodb',
  projects: 'rds',
  'customer-service': 'dynamodb',
}
const BEDROCK_BY_TEMPLATE: Record<TemplateId, boolean> = {
  crm: true,
  inventory: false,
  employees: false,
  expenses: true,
  'sales-dashboard': true,
  documents: true,
  projects: false,
  'customer-service': true,
}

function expectRequiredLayers(architecture: ArchitectureDefinition) {
  const present = ids(architecture)
  expect(present).toEqual(expect.arrayContaining(['cloudfront', 'amplify', 's3'])) // entrega y alojamiento
  expect(present).toEqual(expect.arrayContaining(['api-gateway', 'lambda'])) // API y cómputo
  expect(present.some((id) => id === 'rds' || id === 'dynamodb')).toBe(true) // datos
  expect(present.filter((id) => id === 'rds' || id === 'dynamodb')).toHaveLength(1)
}

describe('deriveTraits y selectServices con plantillas (7.2)', () => {
  it.each(TEMPLATE_IDS)('%s sigue la tabla documentada', (id) => {
    const architecture = generateArchitecture(template(id))
    expectRequiredLayers(architecture)
    expect(ids(architecture)).toContain(DATABASE_BY_TEMPLATE[id])
    expect(ids(architecture).includes('bedrock')).toBe(BEDROCK_BY_TEMPLATE[id])
    expect(ids(architecture)).toContain('cognito')
    expect(deriveTraits(template(id)).dataModel).toBe(DATABASE_BY_TEMPLATE[id] === 'rds' ? 'relational' : 'document')
  })

  it('todas las plantillas usan solo servicios del catálogo, sin duplicados', () => {
    for (const id of TEMPLATE_IDS) {
      const list = ids(generateArchitecture(template(id)))
      expect(new Set(list).size).toBe(list.length)
    }
  })

  it('cada responsabilidad menciona el nombre de la aplicación', () => {
    const architecture = generateArchitecture(template('crm'))
    architecture.services.forEach((s) => expect(es.message(s.responsibility)).toContain('CRM Comercial'))
    architecture.services.forEach((s) => expect(s.responsibility.params?.name).toEqual({ key: 'newapp.templates.crm.name' }))
  })
})

describe('deriveTraits y selectServices con requisitos personalizados (7.2)', () => {
  it.each(DOMAINS)('el dominio %s elige el almacén documentado', (domain) => {
    const source = custom({ domain, domainOther: domain === 'other' ? 'Minería' : undefined })
    const expected = ['retail', 'telecom', 'education'].includes(domain) ? 'dynamodb' : 'rds'
    expect(ids(generateArchitecture(source))).toContain(expected)
  })

  it('un caso sin inicio de sesión ni IA no incluye Cognito ni Bedrock', () => {
    const architecture = generateArchitecture(custom())
    expectRequiredLayers(architecture)
    expect(ids(architecture)).not.toContain('cognito')
    expect(ids(architecture)).not.toContain('bedrock')
  })

  it('dos tipos de usuario o palabras clave de acceso incluyen Cognito', () => {
    expect(ids(generateArchitecture(custom({ userTypes: ['Analista', 'Supervisor'] })))).toContain('cognito')
    expect(ids(generateArchitecture(custom({ features: ['Inicio de sesión corporativo'] })))).toContain('cognito')
    expect(ids(generateArchitecture(custom({ objectives: ['Controlar permisos por área'] })))).toContain('cognito')
  })

  it('palabras clave de IA (con tildes) incluyen Bedrock', () => {
    expect(ids(generateArchitecture(custom({ features: ['Recomendación de productos'] })))).toContain('bedrock')
    expect(ids(generateArchitecture(custom({ features: ['Chatbot de ayuda'] })))).toContain('bedrock')
    expect(ids(generateArchitecture(custom({ objectives: ['Clasificación automática de casos'] })))).toContain('bedrock')
  })

  it('las palabras clave no coinciden dentro de otras palabras', () => {
    // "ia" dentro de "historia" o "diario" no es IA; "roles" dentro de "petroleros" no es acceso por roles.
    const architecture = generateArchitecture(custom({ features: ['Historia diaria de petroleros'] }))
    expect(ids(architecture)).not.toContain('bedrock')
    expect(ids(architecture)).not.toContain('cognito')
  })

  it('las funcionalidades con archivos conectan Lambda con S3', () => {
    const withFiles = generateArchitecture(custom({ features: ['Adjuntar documentos PDF'] }))
    expect(withFiles.connections.some((c) => c.from === 'lambda' && c.to === 's3')).toBe(true)
    const without = generateArchitecture(custom())
    expect(without.connections.some((c) => c.from === 'lambda' && c.to === 's3')).toBe(false)
  })

  it('el perfil de uso crece con el tamaño de los requisitos y Bedrock fija las solicitudes de IA', () => {
    const small = generateArchitecture(custom()).usageProfile
    const large = generateArchitecture(
      custom({ features: Array.from({ length: 8 }, (_, i) => `Función ${i}`), userTypes: ['A1a', 'B2b', 'C3c', 'D4d'] }),
    ).usageProfile
    expect(small.tier).toBe('small')
    expect(large.tier).toBe('large')
    expect(small.monthlyAiRequests).toBe(0)
    expect(generateArchitecture(custom({ features: ['Asistente virtual'] })).usageProfile.monthlyAiRequests).toBeGreaterThan(0)
  })
})

describe('buildConnections (7.3)', () => {
  const all: ApplicationSource[] = [...TEMPLATE_IDS.map(template), custom(), custom({ userTypes: ['Uno', 'Dos'], features: ['Asistente de archivos'] })]

  it.each(all.map((source, i) => [i, source] as const))('fuente %s: conexiones válidas', (_i, source) => {
    const architecture = generateArchitecture(source)
    const nodeIds = new Set<string>(['users', ...ids(architecture)])
    architecture.connections.forEach((c) => {
      expect(nodeIds.has(c.from)).toBe(true)
      expect(nodeIds.has(c.to)).toBe(true)
      expect(es(c.labelKey).trim()).not.toBe('')
      expect(c.from).not.toBe(c.to)
    })
    const connected = new Set<string>(architecture.connections.flatMap((c) => [c.from, c.to]))
    expect([...nodeIds].filter((id) => !connected.has(id))).toEqual([])
    const orders = architecture.connections.map((c) => c.order)
    expect(new Set(orders).size).toBe(orders.length)
    expect(orders).toEqual(orders.map((_, i) => i + 1))
    expect(new Set(architecture.connections.map((c) => c.id)).size).toBe(orders.length)
  })

  it('es determinista', () => {
    const services = selectServices({ dataModel: 'relational', requiresAuth: true, usesAi: true }, 'X')
    expect(buildConnections(services, { usesFiles: true })).toEqual(buildConnections(services, { usesFiles: true }))
  })

  it('sigue la tabla de reglas del diseño', () => {
    const architecture = generateArchitecture(template('documents'))
    expect(architecture.connections.map((c) => `${c.from}>${c.to}`)).toEqual([
      'users>cloudfront',
      'cloudfront>amplify',
      'cloudfront>s3',
      'cloudfront>api-gateway',
      'api-gateway>cognito',
      'api-gateway>lambda',
      'lambda>dynamodb',
      'lambda>s3',
      'lambda>bedrock',
    ])
  })
})

describe('layoutDiagram (7.4)', () => {
  const sources: ApplicationSource[] = [...TEMPLATE_IDS.map(template), custom()]
  const overlaps = (a: { x: number; y: number; width: number; height: number }, b: typeof a) =>
    a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height

  it.each(['desktop', 'mobile'] as const)('modo %s: sin solapes, con trazado por conexión y dentro del lienzo', (mode) => {
    for (const source of sources) {
      const architecture = generateArchitecture(source)
      const layout = layoutDiagram(architecture, mode)
      expect(layout.mode).toBe(mode)
      expect(layout.nodes).toHaveLength(architecture.services.length + 1)
      layout.nodes.forEach((a, i) => {
        layout.nodes.slice(i + 1).forEach((b) => expect(overlaps(a, b)).toBe(false))
        expect(a.x).toBeGreaterThanOrEqual(0)
        expect(a.y).toBeGreaterThanOrEqual(0)
        expect(a.x + a.width).toBeLessThanOrEqual(layout.width)
        expect(a.y + a.height).toBeLessThanOrEqual(layout.height)
      })
      expect(layout.edges.map((e) => e.connectionId)).toEqual(architecture.connections.map((c) => c.id))
      layout.edges.forEach((edge) => {
        expect(edge.path).toMatch(/^M-?\d/)
        const coords = [...edge.path.matchAll(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)]
        expect(coords.length).toBeGreaterThanOrEqual(2)
        coords.forEach(([, x, y]) => {
          expect(Number(x)).toBeGreaterThanOrEqual(0)
          expect(Number(x)).toBeLessThanOrEqual(layout.width)
          expect(Number(y)).toBeGreaterThanOrEqual(0)
          expect(Number(y)).toBeLessThanOrEqual(layout.height)
        })
      })
    }
  })

  it('el modo mobile apila los nodos en vertical dentro de 320 px', () => {
    const layout = layoutDiagram(generateArchitecture(template('crm')), 'mobile')
    expect(layout.width).toBeLessThanOrEqual(320)
    expect(layout.width).toBe(MOBILE_WIDTH)
    const xs = new Set(layout.nodes.map((n) => n.x))
    expect(xs.size).toBe(1)
    const ys = layout.nodes.map((n) => n.y)
    expect([...ys].sort((a, b) => a - b)).toEqual(ys)
  })

  it('el modo desktop usa columnas por capa y nodos del tamaño definido', () => {
    const layout = layoutDiagram(generateArchitecture(template('crm')), 'desktop')
    expect(new Set(layout.nodes.map((n) => n.x)).size).toBe(6)
    layout.nodes.forEach((n) => expect(n.width).toBe(DESKTOP_NODE.width))
  })

  it('es determinista', () => {
    const architecture = generateArchitecture(template('documents'))
    expect(layoutDiagram(architecture, 'desktop')).toEqual(layoutDiagram(architecture, 'desktop'))
    expect(layoutDiagram(architecture, 'mobile')).toEqual(layoutDiagram(architecture, 'mobile'))
  })
})

describe('generateArchitecture (7.5)', () => {
  it('declara una propuesta simulada con texto alternativo que lista servicios y relaciones', () => {
    for (const id of TEMPLATE_IDS) {
      const architecture = generateArchitecture(template(id))
      expect(architecture.isSimulatedProposal).toBe(true)
      expect(architecture.sourceKey).toBe(`template:${id}`)
      architecture.services.forEach((s) => expect(textOf(architecture)).toContain(s.name))
      architecture.connections.forEach((c) => expect(textOf(architecture)).toContain(es(c.labelKey)))
      expect(architecture.rationale.length).toBeGreaterThanOrEqual(3)
      expect(architecture.layers.map((l) => l.order)).toEqual(architecture.layers.map((_, i) => i + 1))
    }
  })

  it('es determinista para plantillas y requisitos personalizados', () => {
    for (const source of [...TEMPLATE_IDS.map(template), custom()]) {
      expect(JSON.stringify(generateArchitecture(source))).toBe(JSON.stringify(generateArchitecture(source)))
    }
  })

  it('las ocho plantillas producen arquitecturas distintas en al menos servicios o contexto', () => {
    const texts = new Set(TEMPLATE_IDS.map((id) => textOf(generateArchitecture(template(id)))))
    expect(texts.size).toBe(8)
  })

  it('la salida no contiene texto resuelto: solo claves, descriptores, nombres AWS y el texto de la persona usuaria', () => {
    for (const source of TEMPLATE_IDS.map(template)) {
      const architecture = generateArchitecture(source)
      const json = JSON.stringify(architecture)
      expect(json).not.toMatch(/[áéíóúñÁÉÍÓÚÑ]/)
      const keys = [
        ...architecture.services.flatMap((s) => [s.categoryKey, s.descriptionKey, s.responsibility.key]),
        ...architecture.connections.map((c) => c.labelKey),
        ...architecture.layers.map((l) => l.titleKey),
        ...architecture.rationale.map((r) => r.key),
        architecture.textDescription.intro.key,
        ...architecture.textDescription.connections.map((c) => c.key),
      ]
      expectKeysResolveInAllLocales(keys, `arquitectura ${architecture.sourceKey}`)
    }
  })
  it('los nombres de servicios AWS no cambian', () => {
    const architecture = generateArchitecture(template('documents'))
    expect(architecture.services.map((s) => s.name)).toEqual(
      expect.arrayContaining(['Amazon CloudFront', 'AWS Amplify', 'Amazon S3', 'Amazon API Gateway', 'AWS Lambda', 'Amazon DynamoDB', 'Amazon Cognito', 'Amazon Bedrock']),
    )
  })
  it('palabras clave en es, en y pt-BR producen los mismos rasgos (D24)', () => {
    const make = (features: string[], objectives: string[]) => deriveTraits(custom({ features, objectives, userTypes: ['Analista'] }))
    const auth = [make(['Inicio de sesión con roles'], ['Ordenar el negocio']), make(['Login with user permissions'], ['Organize the business']), make(['Autenticação com permissões'], ['Organizar o negócio'])]
    const ai = [make(['Asistente con inteligencia artificial'], ['Ordenar']), make(['Assistant with artificial intelligence'], ['Organize']), make(['Assistente com inteligência artificial'], ['Organizar'])]
    const files = [
      generateArchitecture(custom({ features: ['Adjuntar archivos PDF'] })),
      generateArchitecture(custom({ features: ['Attach files and images'] })),
      generateArchitecture(custom({ features: ['Anexar arquivos e imagens'] })),
    ]
    expect(new Set(auth.map((t) => t.requiresAuth))).toEqual(new Set([true]))
    expect(new Set(ai.map((t) => t.usesAi))).toEqual(new Set([true]))
    files.forEach((a) => expect(a.connections.some((c) => c.from === 'lambda' && c.to === 's3')).toBe(true))
  })
  it('rechaza una plantilla desconocida con un error claro', () => {
    expect(() => generateArchitecture({ kind: 'template', templateId: 'nope' as TemplateId })).toThrow(RangeError)
  })

  const text = fc.string({ maxLength: 40 })
  const requirements = fc.record({
    name: text,
    description: text,
    domain: fc.constantFrom(...DOMAINS),
    domainOther: fc.option(text, { nil: undefined }),
    objectives: fc.array(text, { maxLength: 6 }),
    features: fc.array(text, { maxLength: 11 }),
    userTypes: fc.array(text, { maxLength: 7 }),
  })

  it('propiedad: para cualquier requisito es determinista, tiene las capas requeridas y no lanza', () => {
    fc.assert(
      fc.property(requirements, (r) => {
        const source: ApplicationSource = { kind: 'custom', requirements: r }
        const a = generateArchitecture(source)
        expect(JSON.stringify(a)).toBe(JSON.stringify(generateArchitecture(source)))
        expectRequiredLayers(a)
        expect(ids(a).includes('cognito')).toBe(a.traits.requiresAuth)
        expect(ids(a).includes('bedrock')).toBe(a.traits.usesAi)
        for (const mode of ['desktop', 'mobile'] as const) {
          expect(layoutDiagram(a, mode).edges).toHaveLength(a.connections.length)
        }
      }),
      { numRuns: 200 },
    )
  })
})
