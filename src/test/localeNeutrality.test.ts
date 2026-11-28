/**
 * Neutralidad de idioma (tarea 22.10, design 14.12, Req 25.1, 25.4, 25.11).
 * (a) No hay literales en español en `services/`, `domain/` ni `mocks/`. Se permiten nombres AWS y de regiones y,
 *     hasta la fase 29, el generador HTML y sus blueprints (que se localizan en esa fase). Los mensajes de las
 *     excepciones de programación (`RangeError`, `Error`) se excluyen porque nunca llegan a la interfaz.
 * (b) Los campos visibles de los resultados de servicio son descriptores, claves o códigos, sus claves existen en los
 *     tres idiomas y los resultados no dependen del idioma activo.
 */
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import type { StepEvent } from '@/services/contracts'
import { createMockServices } from '@/services/registry'
import type { ApplicationSource, MessageDescriptor } from '@/types'
import { expectKeysResolveInAllLocales } from './localeFixtures'

const ROOT = join(process.cwd(), 'src')

/** Archivos excluidos del escaneo, cada uno con su motivo. */
const ALLOW_FILES: ReadonlyArray<[RegExp, string]> = [
  [/[\\/]domain[\\/]html[\\/]/, 'Generador HTML: se localiza en la fase 29 (Generation_Locale).'],
  [/[\\/]mocks[\\/]data[\\/]blueprints[\\/]/, 'Blueprints de la aplicación generada: fase 29.'],
  [/[\\/]mocks[\\/]data[\\/]templateDescriptions\.ts$/, 'Descripciones usadas solo por los blueprints: fase 29.'],
  [/[\\/]domain[\\/]architecture[\\/]deriveTraits\.ts$/, 'Patrones de palabras clave en es, en y pt-BR para detectar rasgos (D24); no se muestran.'],
]

/** Nombres técnicos y de productos que no se traducen. */
const ALLOW_TEXT = [/São Paulo/g, /\bUSD\b/g]

const SPANISH_SIGNAL = /[áéíóúñ¿¡]|\b(de|la|el|los|las|para|por|con|una|del)\s+\p{L}+/iu

function* sourceFiles(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) yield* sourceFiles(path)
    else if (/\.(ts|tsx)$/.test(name) && !/\.test(-d)?\.(ts|tsx)$/.test(name)) yield path
  }
}

/** Literales de cadena del código, sin comentarios ni mensajes de excepciones de programación. */
function stringLiterals(source: string): string[] {
  const code = source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1')
    .replace(/new \w*Error\(\s*(`(?:[^`\\]|\\.)*`|'(?:[^'\\\n]|\\.)*')\s*\)/g, 'new Error()')
  return [...code.matchAll(/'((?:[^'\\\n]|\\.)*)'|`((?:[^`\\]|\\.)*)`|"((?:[^"\\\n]|\\.)*)"/g)].map((m) => m[1] ?? m[2] ?? m[3] ?? '')
}

function findSpanishLiterals(files: Iterable<string>): string[] {
  const findings: string[] = []
  for (const file of files) {
    if (ALLOW_FILES.some(([pattern]) => pattern.test(file))) continue
    for (const literal of stringLiterals(readFileSync(file, 'utf8'))) {
      if (/^[@./]/.test(literal)) continue // rutas de importación
      const cleaned = ALLOW_TEXT.reduce((text, pattern) => text.replace(pattern, ''), literal)
      if (SPANISH_SIGNAL.test(cleaned)) findings.push(`${relative(ROOT, file)}: ${literal.slice(0, 80)}`)
    }
  }
  return findings
}

describe('neutralidad de idioma (tarea 22.10)', () => {
  it('services/, domain/ y mocks/ no contienen literales en español visibles para la persona usuaria', () => {
    const files = ['services', 'domain', 'mocks'].flatMap((dir) => [...sourceFiles(join(ROOT, dir))])
    expect(findSpanishLiterals(files)).toEqual([])
  })

  it('el escaneo detecta un literal en español agregado a un archivo de servicio', () => {
    const dir = mkdtempSync(join(tmpdir(), 'qs-neutral-'))
    const scratch = join(dir, 'scratchService.ts')
    try {
      writeFileSync(scratch, "export const status = { label: 'Generando la aplicación' }\nthrow new RangeError('Mensaje de desarrollo')\n")
      const findings = findSpanishLiterals([scratch])
      expect(findings).toHaveLength(1)
      expect(findings[0]).toContain('Generando la aplicación')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe('contratos de servicio sin texto resuelto (tarea 22.10)', () => {
  const template: ApplicationSource = { kind: 'template', templateId: 'documents' }

  async function collect() {
    const services = createMockServices({ latencyMs: 0, assessmentDurationMs: 0, generationDurationMs: 0, seed: 3, now: () => new Date('2026-01-15T12:00:00.000Z') })
    const apps = await services.modernization.listLegacyApplications()
    const templates = await services.applicationGeneration.listTemplates()
    const activity: MessageDescriptor[] = []
    const onEvent = (event: StepEvent<string>) => {
      if ('activityMessage' in event) activity.push(event.activityMessage)
    }
    const assessment = await services.modernization.runAssessment({ application: apps[0]!, runId: 1 }, { onEvent })
    const generation = await services.applicationGeneration.runGeneration({ source: template, runId: 1 }, { onEvent })
    const report = await services.report.getReportMetadata(assessment)
    const architecture = await services.applicationGeneration.generateArchitecture(template)
    const cost = await services.costEstimation.estimateRegionalCosts(architecture)
    return { apps, templates, activity, assessment, generation, report, architecture, cost }
  }

  it('los campos visibles son descriptores, claves o códigos y sus claves existen en los tres idiomas', async () => {
    const r = await collect()
    const keys = [
      ...r.apps.flatMap((app) => [app.nameKey, app.descriptionKey]),
      ...r.templates.flatMap((t) => [t.nameKey, t.descriptionKey]),
      ...r.activity.map((descriptor) => descriptor.key),
      `modernization.report.engine.${r.report.engine}`,
      ...r.architecture.services.flatMap((service) => [service.categoryKey, service.descriptionKey, service.responsibility.key]),
      ...r.architecture.connections.map((connection) => connection.labelKey),
      ...r.architecture.rationale.map((line) => line.key),
      ...r.cost.rows.map((row) => row.basis.key),
      ...r.cost.metadata.assumptions.map((line) => line.key),
    ]
    expect(r.activity.length).toBeGreaterThan(0)
    expectKeysResolveInAllLocales(keys, 'resultados de servicio')
    expect(JSON.stringify(r)).not.toMatch(/[áéíóúñ]/)
  })

  it('los resultados son idénticos aunque cambie el idioma del documento', async () => {
    const first = await collect()
    document.documentElement.lang = 'en'
    const second = await collect()
    document.documentElement.lang = 'pt-BR'
    const third = await collect()
    document.documentElement.lang = ''
    expect(second).toEqual(first)
    expect(third).toEqual(first)
  })
})
