import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'

/** Verificación del build (tareas 19.2 y 19.3). Se omite si aún no existe `dist` (ejecute `npm run build`). */
const assets = resolve(process.cwd(), 'dist', 'assets')
const hasBuild = existsSync(assets)
const files = hasBuild ? readdirSync(assets) : []
const read = (name: string) => readFileSync(join(assets, name), 'utf8')

/** Presupuesto del chunk inicial, en bytes sin comprimir (documentado en el README). */
const INITIAL_CHUNK_BUDGET = 520 * 1024

describe.skipIf(!hasBuild)('build de producción', () => {
  const entry = files.find((f) => /^index-.*\.js$/.test(f))!
  const generator = files.find((f) => /^generateApplicationHtml-.*\.js$/.test(f))

  it('hay un chunk por pantalla de ruta', () => {
    for (const page of ['ScenarioSelectorPage', 'LegacySelectionPage', 'AssessmentPage', 'ReportPage', 'AppSourcePage', 'GenerationPage', 'ResultPage', 'NotFoundPage']) {
      expect(files.some((f) => f.startsWith(`${page}-`))).toBe(true)
    }
  })

  it('el generador HTML y sus blueprints están en un chunk propio, fuera del inicial', () => {
    expect(generator).toBeDefined()
    expect(read(generator!)).toContain('renderDashboard')
    expect(read(generator!)).toContain('Indicadores del embudo de ventas')
    expect(read(entry)).not.toContain('renderDashboard')
    expect(read(entry)).not.toContain('Indicadores del embudo de ventas')
  })

  it('el chunk inicial respeta el presupuesto de tamaño', () => {
    expect(statSync(join(assets, entry)).size).toBeLessThanOrEqual(INITIAL_CHUNK_BUDGET)
  })

  it('no publica mapas de código fuente', () => {
    expect(files.some((f) => f.endsWith('.map'))).toBe(false)
  })
})
