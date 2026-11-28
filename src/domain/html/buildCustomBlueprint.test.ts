import { describe, expect, it } from 'vitest'
import type { CustomRequirements } from '@/types'
import { findExternalReferences } from '@/test/selfContained'
import { loadGeneratedApp } from '@/test/loadGeneratedApp'
import { buildCustomBlueprint } from './buildCustomBlueprint'
import { buildDocument } from './buildDocument'

const base = (patch: Partial<CustomRequirements> = {}): CustomRequirements => ({
  name: 'Gestor de Flota',
  description: 'Controla vehículos, conductores y mantenciones de una flota.',
  domain: 'logistics',
  objectives: ['Reducir costos'],
  features: ['Vehículos', 'Conductores', 'Mantenciones', 'Rutas'],
  userTypes: ['Despachador', 'Conductor'],
  ...patch,
})

describe('buildCustomBlueprint (6.3)', () => {
  it('usa nombre, dominio, funciones y tipos de usuario en el contenido y la navegación', () => {
    const bp = buildCustomBlueprint(base())
    const html = buildDocument(bp)
    expect(bp.views.length).toBeGreaterThanOrEqual(3)
    expect(html).toContain('<title>Gestor de Flota</title>')
    expect(html).toContain('Logística')
    for (const feature of ['Vehículos', 'Conductores', 'Mantenciones', 'Rutas']) expect(html).toContain(feature)
    for (const user of ['Despachador', 'Conductor']) expect(html).toContain(user)
  })

  it('usa el dominio libre cuando el dominio es "other"', () => {
    const html = buildDocument(buildCustomBlueprint(base({ domain: 'other', domainOther: 'Minería submarina' })))
    expect(html).toContain('Minería submarina')
  })

  it('es determinista y cambia con la entrada', () => {
    const a = buildDocument(buildCustomBlueprint(base()))
    expect(buildDocument(buildCustomBlueprint(base()))).toBe(a)
    expect(buildDocument(buildCustomBlueprint(base({ name: 'Otro nombre' })))).not.toBe(a)
  })

  it('el documento personalizado no referencia recursos externos', () => {
    expect(findExternalReferences(buildDocument(buildCustomBlueprint(base())))).toEqual([])
  })

  it('el formulario agrega columnas solo para las primeras funciones y no rompe con una sola función', () => {
    const bp = buildCustomBlueprint(base({ features: ['Única'], userTypes: ['Solo'] }))
    const table = bp.views.find((v) => v.kind === 'table')
    expect(table?.columns?.map((c) => c.label)).toContain('Única')
    expect(bp.dataset.registros?.every((r) => typeof r.f0 === 'number')).toBe(true)
  })

  const MALICIOUS = '</script><script>window.__pwned=1</script><img src=x onerror=alert(1)>"\'&\u2028'
  const fields: [string, Partial<CustomRequirements>][] = [
    ['nombre', { name: MALICIOUS }],
    ['descripción', { description: MALICIOUS }],
    ['dominio libre', { domain: 'other', domainOther: MALICIOUS }],
    ['objetivos', { objectives: [MALICIOUS] }],
    ['funciones', { features: [MALICIOUS, 'Segunda'] }],
    ['tipos de usuario', { userTypes: [MALICIOUS, 'Otro'] }],
  ]

  it.each(fields)('no inyecta marcado ejecutable desde %s', (_label, patch) => {
    const html = buildDocument(buildCustomBlueprint(base(patch)))
    const doc = new DOMParser().parseFromString(html, 'text/html')
    // Solo los dos scripts del documento: datos JSON y runtime.
    expect(doc.querySelectorAll('script')).toHaveLength(2)
    expect(doc.querySelector('img')).toBeNull()
    expect(html).not.toContain('<script>window.__pwned')
    expect(html).not.toContain('<img src=x')
    expect(doc.getElementById('app-data')?.textContent).not.toMatch(/[\u2028\u2029]/)
    expect(doc.querySelector('[onerror]')).toBeNull()
  })

  // Los objetivos no se muestran en la aplicación generada (Req 10.9 solo exige nombre, dominio, funciones y usuarios).
  const rendered = fields.filter(([label]) => label !== 'objetivos')
  it.each(rendered)('el texto de %s llega como texto plano al renderizar el documento', (_label, patch) => {
    const app = loadGeneratedApp(buildDocument(buildCustomBlueprint(base(patch))))
    try {
      expect((app.win as unknown as Record<string, unknown>).__pwned).toBeUndefined()
      expect(app.doc.querySelectorAll('script')).toHaveLength(2)
      expect(app.doc.querySelector('img')).toBeNull()
      let visibleText = app.doc.querySelector('header')?.textContent ?? ''
      app.doc.querySelectorAll<HTMLButtonElement>('nav button').forEach((button) => {
        button.click()
        visibleText += app.doc.querySelector('main')?.textContent ?? ''
      })
      expect(visibleText).toContain('<script>window.__pwned=1</script>')
    } finally {
      app.dispose()
    }
  })
})