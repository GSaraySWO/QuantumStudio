import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import type { ApplicationSource } from '@/types'
import { generateApplicationHtml } from './generateApplicationHtml'

const custom: ApplicationSource = {
  kind: 'custom',
  requirements: {
    name: 'Mi Proyecto',
    description: 'Una aplicación personalizada para pruebas del generador.',
    domain: 'education',
    objectives: ['Mejorar el aprendizaje'],
    features: ['Cursos', 'Notas'],
    userTypes: ['Docente', 'Estudiante'],
  },
}

describe('generateApplicationHtml (6.7)', () => {
  it('genera el documento y los metadatos para una plantilla', () => {
    const result = generateApplicationHtml({ kind: 'template', templateId: 'inventory' })
    expect(result.name).toBe('Control de Inventario')
    expect(result.viewNames.length).toBeGreaterThanOrEqual(3)
    expect(result.html).toContain('<title>Control de Inventario</title>')
    expect(result.description).not.toBe('')
  })

  it('genera el documento para requisitos personalizados', () => {
    const result = generateApplicationHtml(custom)
    expect(result.name).toBe('Mi Proyecto')
    expect(result.viewNames).toEqual(['Panel', 'Registros', 'Nuevo registro', 'Usuarios y roles'])
    expect(result.html).toContain('Docente')
  })

  it('es determinista', () => {
    expect(generateApplicationHtml(custom)).toEqual(generateApplicationHtml(custom))
  })

  it('ningún archivo de pages, components ni layouts lo importa de forma estática', () => {
    const files: string[] = []
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir)) {
        const full = join(dir, entry)
        if (statSync(full).isDirectory()) walk(full)
        else if (/\.(ts|tsx)$/.test(entry) && !/\.test\./.test(entry)) files.push(full)
      }
    }
    ;['src/pages', 'src/components', 'src/layouts'].forEach(walk)
    expect(files.length).toBeGreaterThan(0)
    const offenders = files.filter((f) => /from\s+['"]@\/domain\/html\/generateApplicationHtml['"]/.test(readFileSync(f, 'utf8')))
    expect(offenders).toEqual([])
  })

  it('se puede cargar con import() dinámico', async () => {
    const mod = await import('./generateApplicationHtml')
    expect(typeof mod.generateApplicationHtml).toBe('function')
  })
})