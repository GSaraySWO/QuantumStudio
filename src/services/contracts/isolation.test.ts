import { describe, expect, it } from 'vitest'

// Fuentes (sin pruebas) de tipos y contratos, leídas como texto.
const sources = import.meta.glob(['../../types/*.ts', './*.ts', '!**/*.test.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const entries = Object.entries(sources)

describe('aislamiento de tipos y contratos (Task 2.6, 2.9)', () => {
  it('encuentra los archivos esperados', () => {
    expect(entries.length).toBeGreaterThanOrEqual(10)
  })

  it('no importan React, mocks ni implementaciones', () => {
    for (const [file, text] of entries) {
      const imports = [...text.matchAll(/from\s+'([^']+)'/g)].map((m) => m[1])
      for (const spec of imports) {
        expect(spec, file).not.toMatch(/^react($|\/)|react-dom|services\/mock|\/mocks(\/|$)/)
      }
    }
  })

  it('no usan `any`', () => {
    for (const [file, text] of entries) {
      const code = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')
      expect(code, file).not.toMatch(/:\s*any\b|<any>|\bas any\b|\bany\[\]/)
    }
  })
})
