/** Suite del módulo HTML (6.6): las 8 plantillas y los requisitos personalizados. */
import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { loadGeneratedApp } from '@/test/loadGeneratedApp'
import { findExternalReferences } from '@/test/selfContained'
import { templateBlueprints } from '@/mocks/data/blueprints'
import type { CustomRequirements, TemplateId } from '@/types'
import { generatedAppEs } from './catalogs/es'
import { buildCustomBlueprint } from './buildCustomBlueprint'
import { buildDocument } from './buildDocument'
import type { Blueprint } from './blueprint'

const templateIds = Object.keys(templateBlueprints) as TemplateId[]
const custom: CustomRequirements = {
  name: 'Clínica Dental',
  description: 'Agenda de pacientes, tratamientos y facturación de la clínica.',
  domain: 'health',
  objectives: ['Reducir inasistencias'],
  features: ['Pacientes', 'Citas', 'Tratamientos'],
  userTypes: ['Recepcionista', 'Dentista'],
}
const cases: [string, Blueprint][] = [
  ...templateIds.map((id): [string, Blueprint] => [id, templateBlueprints[id]]),
  ['custom', buildCustomBlueprint(custom)],
]

describe.each(cases)('documento de %s', (_label, blueprint) => {
  const html = buildDocument(blueprint)

  it('es un documento HTML5 válido con título, lang y viewport', () => {
    const doc = new DOMParser().parseFromString(html, 'text/html')
    expect(html.startsWith('<!doctype html>')).toBe(true)
    expect(doc.documentElement.lang).toBe('es')
    expect(doc.title).toBe(blueprint.title)
    expect(doc.querySelector('meta[name="viewport"]')).not.toBeNull()
  })

  it('es autocontenido, determinista y no muestra el banner de demostración', () => {
    expect(findExternalReferences(html)).toEqual([])
    expect(buildDocument(blueprint)).toBe(html)
    expect(html).not.toContain('Aplicación simulada generada para demostración con datos sintéticos')
  })

  it('tiene al menos 3 vistas navegables', () => {
    const app = loadGeneratedApp(html)
    try {
      const buttons = [...app.doc.querySelectorAll<HTMLButtonElement>('nav button')]
      expect(buttons.length).toBeGreaterThanOrEqual(3)
      // Navegación: solo la sección activa es visible y el botón activo tiene aria-current.
      buttons.forEach((button, index) => {
        button.click()
        const visible = [...app.doc.querySelectorAll<HTMLElement>('section[data-view]')].filter((s) => !s.hidden)
        expect(visible).toHaveLength(1)
        expect(visible[0]?.getAttribute('data-view')).toBe(button.getAttribute('data-nav'))
        expect(button.getAttribute('aria-current')).toBe('page')
        expect(buttons.filter((b) => b.getAttribute('aria-current') === 'page')).toHaveLength(1)
        expect(visible[0]?.querySelector('[data-body]')?.childElementCount).toBeGreaterThan(0)
        expect(index).toBeLessThan(buttons.length)
      })
    } finally {
      app.dispose()
    }
  })

  it('la búsqueda filtra la tabla y se puede limpiar', () => {
    const app = loadGeneratedApp(html)
    try {
      const tableView = blueprint.views.find((v) => v.kind === 'table' && v.searchable)
      expect(tableView).toBeDefined()
      app.doc.querySelector<HTMLButtonElement>(`nav button[data-nav="${tableView?.id}"]`)?.click()
      const input = app.doc.querySelector<HTMLInputElement>('input[type="search"]')
      const rows = () => app.doc.querySelectorAll('tbody tr').length
      const total = rows()
      expect(total).toBeGreaterThan(1)
      const firstRow = blueprint.dataset[tableView?.collection ?? '']?.[0] ?? {}
      const needle = String(Object.values(firstRow)[0])
      input!.value = needle.toUpperCase()
      input!.dispatchEvent(new app.win.Event('input', { bubbles: true }))
      expect(rows()).toBeGreaterThanOrEqual(1)
      expect(rows()).toBeLessThan(total)
      input!.value = 'zzz-sin-coincidencias'
      input!.dispatchEvent(new app.win.Event('input', { bubbles: true }))
      expect(rows()).toBe(0)
      expect(app.doc.body.textContent).toContain(generatedAppEs.noResults)
      input!.value = ''
      input!.dispatchEvent(new app.win.Event('input', { bubbles: true }))
      expect(rows()).toBe(total)
    } finally {
      app.dispose()
    }
  })
})

describe('interacciones del runtime', () => {
  const blueprint = templateBlueprints.crm
  const open = () => {
    const app = loadGeneratedApp(buildDocument(blueprint))
    const go = (id: string) => app.doc.querySelector<HTMLButtonElement>(`nav button[data-nav="${id}"]`)?.click()
    return { app, go }
  }

  it('el filtro y el orden actúan sobre los datos incrustados', () => {
    const { app, go } = open()
    try {
      go('clientes')
      const select = app.doc.querySelector<HTMLSelectElement>('#clientes-f')!
      select.value = 'Propuesta'
      select.dispatchEvent(new app.win.Event('change', { bubbles: true }))
      const stages = [...app.doc.querySelectorAll('tbody tr')].map((r) => r.children[2]?.textContent)
      expect(stages.length).toBeGreaterThan(0)
      expect(stages.every((s) => s === 'Propuesta')).toBe(true)
      select.value = ''
      select.dispatchEvent(new app.win.Event('change', { bubbles: true }))
      const header = [...app.doc.querySelectorAll<HTMLButtonElement>('th button')].find((b) => b.textContent === 'Valor (USD)')!
      header.click()
      const values = () => [...app.doc.querySelectorAll('tbody tr')].map((r) => Number(r.children[3]?.textContent))
      const asc = values()
      expect(asc).toEqual([...asc].sort((a, b) => a - b))
      const again = [...app.doc.querySelectorAll<HTMLButtonElement>('th button')].find((b) => b.textContent === 'Valor (USD)')!
      again.click()
      expect(values()).toEqual([...asc].sort((a, b) => b - a))
    } finally {
      app.dispose()
    }
  })

  it('el formulario valida, agrega el registro a la tabla y confirma', () => {
    const { app, go } = open()
    try {
      go('nueva')
      const form = app.doc.querySelector<HTMLFormElement>('form')!
      form.dispatchEvent(new app.win.Event('submit', { bubbles: true, cancelable: true }))
      expect([...app.doc.querySelectorAll('.field-error')].filter((e) => !(e as HTMLElement).hidden)).toHaveLength(4)
      expect(app.doc.querySelector('#nueva-i0')?.getAttribute('aria-invalid')).toBe('true')

      const set = (id: string, value: string) => {
        const control = app.doc.querySelector<HTMLInputElement | HTMLSelectElement>(id)!
        control.value = value
      }
      set('#nueva-i0', 'Cliente Nuevo')
      set('#nueva-i1', 'Contacto Nuevo')
      set('#nueva-i2', 'Ganada')
      set('#nueva-i3', '1500')
      form.dispatchEvent(new app.win.Event('submit', { bubbles: true, cancelable: true }))
      expect(app.doc.querySelector('.status')?.textContent).toBe(generatedAppEs.saved)

      go('clientes')
      const text = app.doc.querySelector('tbody')?.textContent ?? ''
      expect(text).toContain('Cliente Nuevo')
      expect(text).toContain('1500')
    } finally {
      app.dispose()
    }
  })
})

describe('propiedades', () => {
  const requirementsArb = fc.record({
    name: fc.string({ minLength: 1 }),
    description: fc.string({ minLength: 1 }),
    domain: fc.constantFrom('finance', 'other', 'retail' as const),
    domainOther: fc.string({ minLength: 1 }),
    objectives: fc.array(fc.string({ minLength: 1 }), { minLength: 1, maxLength: 3 }),
    features: fc.array(fc.string({ minLength: 1 }), { minLength: 1, maxLength: 5 }),
    userTypes: fc.array(fc.string({ minLength: 1 }), { minLength: 1, maxLength: 3 }),
  })

  it('la salida es determinista para cualquier entrada', () => {
    fc.assert(
      fc.property(requirementsArb, (r) => {
        expect(buildDocument(buildCustomBlueprint(r))).toBe(buildDocument(buildCustomBlueprint(r)))
      }),
      { numRuns: 50 },
    )
  })

  it('ningún texto arbitrario añade scripts, elementos o atributos de evento', () => {
    fc.assert(
      fc.property(requirementsArb, (r) => {
        const doc = new DOMParser().parseFromString(buildDocument(buildCustomBlueprint(r)), 'text/html')
        expect(doc.querySelectorAll('script')).toHaveLength(2)
        expect(doc.querySelectorAll('img, iframe, link, object, embed, style')).toHaveLength(1)
        expect(doc.querySelectorAll('[onclick], [onerror], [onload]')).toHaveLength(0)
        expect(doc.title).toBe(r.name.replace(/^[\t\n\f\r ]+|[\t\n\f\r ]+$/g, '').replace(/[\t\n\f\r ]+/g, ' '))
      }),
      { numRuns: 50 },
    )
  })
})