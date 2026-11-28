import { describe, expect, it } from 'vitest'
import { buildDocument } from '@/domain/html/buildDocument'
import { findExternalReferences } from '@/test/selfContained'
import type { TemplateId } from '@/types'
import { templateBlueprints } from '.'

const ALL_TEMPLATES: TemplateId[] = [
  'crm', 'inventory', 'employees', 'expenses', 'sales-dashboard', 'documents', 'projects', 'customer-service',
]

describe('blueprints de plantillas (6.4 y 6.5)', () => {
  it('cubre exactamente los 8 TemplateId', () => {
    expect(Object.keys(templateBlueprints).sort()).toEqual([...ALL_TEMPLATES].sort())
  })

  describe.each(ALL_TEMPLATES)('%s', (id) => {
    const bp = templateBlueprints[id]

    it('tiene al menos 3 vistas con ids únicos', () => {
      expect(bp.views.length).toBeGreaterThanOrEqual(3)
      expect(new Set(bp.views.map((v) => v.id)).size).toBe(bp.views.length)
    })

    it('genera un documento válido y autocontenido', () => {
      const html = buildDocument(bp)
      const doc = new DOMParser().parseFromString(html, 'text/html')
      expect(doc.title).toBe(bp.title)
      expect(findExternalReferences(html)).toEqual([])
    })

    it('enlaza al menos una búsqueda, filtro, orden o formulario a sus datos', () => {
      const interactive = bp.views.filter(
        (v) => (v.kind === 'table' && (v.searchable || v.sortable || v.filterKey)) || v.kind === 'form',
      )
      expect(interactive.length).toBeGreaterThan(0)
      for (const v of interactive) {
        expect(v.collection && bp.dataset[v.collection]?.length).toBeGreaterThan(0)
      }
    })

    it('las vistas apuntan a colecciones y columnas que existen', () => {
      for (const v of bp.views) {
        if (v.collection) expect(bp.dataset[v.collection]).toBeDefined()
        if (v.kind === 'table') {
          const keys = new Set(Object.keys(bp.dataset[v.collection ?? '']?.[0] ?? {}))
          v.columns?.forEach((c) => expect(keys.has(c.key)).toBe(true))
          if (v.filterKey) expect(keys.has(v.filterKey)).toBe(true)
        }
        if (v.kind === 'form') {
          const keys = new Set(Object.keys(bp.dataset[v.collection ?? '']?.[0] ?? {}))
          v.fields?.forEach((f) => expect(keys.has(f.key)).toBe(true))
        }
        if (v.kind === 'cards') {
          const keys = new Set(Object.keys(bp.dataset[v.collection ?? '']?.[0] ?? {}))
          expect(keys.has(v.cardTitleKey ?? '')).toBe(true)
        }
      }
    })

    it('tiene un acento válido, filas sintéticas y vistas con etiqueta', () => {
      expect(bp.accent).toMatch(/^#[0-9a-f]{6}$/i)
      expect(Object.values(bp.dataset).every((rows) => rows.length >= 3)).toBe(true)
      expect(bp.views.every((v) => v.label.trim() !== '')).toBe(true)
    })
  })

  it('cada plantilla produce un documento distinto', () => {
    const docs = ALL_TEMPLATES.map((id) => buildDocument(templateBlueprints[id]))
    expect(new Set(docs).size).toBe(ALL_TEMPLATES.length)
    expect(new Set(ALL_TEMPLATES.map((id) => templateBlueprints[id].title)).size).toBe(ALL_TEMPLATES.length)
  })
})