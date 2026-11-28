import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const script = resolve(process.cwd(), 'scripts', 'securityScan.mjs')
const run = (...args: string[]) => {
  try {
    return { code: 0, out: execFileSync('node', [script, ...args], { encoding: 'utf8', stdio: 'pipe' }) }
  } catch (error) {
    const failure = error as { status: number; stderr: string }
    return { code: failure.status, out: failure.stderr }
  }
}

describe('escaneo de seguridad (16.5)', () => {
  it('el código fuente no contiene secretos ni URLs externas', () => {
    expect(run('src')).toMatchObject({ code: 0 })
  })

  it('el directorio dist, si existe, tampoco', () => {
    if (!existsSync(resolve(process.cwd(), 'dist'))) return
    expect(run('dist')).toMatchObject({ code: 0 })
  })

  it('detecta una clave de AWS y una URL externa', () => {
    const dir = mkdtempSync(join(tmpdir(), 'scan-'))
    try {
      writeFileSync(join(dir, 'a.js'), "const k = 'AKIAABCDEFGHIJKLMNOP'; fetch('https://example.com/x')")
      const result = run(dir)
      expect(result.code).toBe(1)
      expect(result.out).toContain('AWS access key id')
      expect(result.out).toContain('https://example.com/x')
    } finally {
      rmSync(dir, { recursive: true, force: true })
    }
  })
})
