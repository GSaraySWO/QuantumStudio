/**
 * Guardia de texto fijo (tarea 24.8, design 19.7, 14.8): los componentes no contienen texto visible literal.
 * Revisa nodos de texto JSX y los atributos `aria-label`, `title`, `placeholder` y `alt` con letras.
 * Se permiten nombres de producto, nombres AWS e identificadores técnicos de la lista siguiente.
 */
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import ts from 'typescript'

const ROOT = join(process.cwd(), 'src')

/** Texto permitido, cada uno con su motivo. */
const ALLOWED: ReadonlyArray<[RegExp, string]> = [
  [/^Quantum Studio$/, 'Nombre del producto'],
  [/^USD$/, 'Código de moneda'],
  [/^\*$/, 'Marcador visual de campo obligatorio (el texto accesible sale del diccionario)'],
]

function* tsxFiles(dir: string): Generator<string> {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) {
      if (name === 'test') continue
      yield* tsxFiles(path)
    } else if (name.endsWith('.tsx') && !/\.test\.tsx$/.test(name)) yield path
  }
}

const ATTRIBUTES = new Set(['aria-label', 'title', 'placeholder', 'alt'])

/** Analiza el archivo con el compilador de TypeScript: nodos de texto JSX y atributos visibles con texto literal. */
export function findHardcodedCopy(file: string): string[] {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const findings: string[] = []
  const report = (text: string) => {
    const value = text.trim()
    if (!/\p{L}{2,}/u.test(value)) return
    if (ALLOWED.some(([pattern]) => pattern.test(value))) return
    findings.push(`${relative(ROOT, file)}: ${value.slice(0, 60)}`)
  }
  const visit = (node: ts.Node) => {
    if (ts.isJsxText(node)) report(node.text)
    if (ts.isJsxAttribute(node) && ATTRIBUTES.has(node.name.getText(source)) && node.initializer) {
      const init = node.initializer
      if (ts.isStringLiteral(init)) report(init.text)
      if (ts.isJsxExpression(init) && init.expression && (ts.isStringLiteral(init.expression) || ts.isNoSubstitutionTemplateLiteral(init.expression))) {
        report(init.expression.text)
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(source)
  return findings
}
describe('sin texto fijo en los componentes (tarea 24.8)', () => {
  it('ningún componente, página o layout contiene texto visible literal', () => {
    const findings = [...tsxFiles(ROOT)].flatMap(findHardcodedCopy)
    expect(findings).toEqual([])
  })

  it('la guardia detecta un componente con una etiqueta literal', () => {
    const dir = mkdtempSync(join(tmpdir(), 'qs-copy-'))
    const file = join(dir, 'Scratch.tsx')
    try {
      writeFileSync(file, 'export function Scratch() {\n  return <button aria-label="Cerrar ventana">Guardar cambios</button>\n}\n')
      expect(findHardcodedCopy(file)).toHaveLength(2)
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
