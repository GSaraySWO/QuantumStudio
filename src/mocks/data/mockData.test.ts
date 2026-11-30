import { describe, expect, it } from 'vitest'
import { ICON_MAP } from '@/components/common/IconByKey'
import { assessmentSteps, generationSteps } from '@/domain/steps'
import { sampleReportUrl } from '@/domain/catalog/sampleReports'
import type { BusinessCriticality, Complexity, LegacyTechnology, TemplateId } from '@/types'
import { expectKeysResolveInAllLocales, tFor } from '@/test/localeFixtures'
import { assessmentActivityKeys, generationActivityKeys } from './activityMessages'
import { templateBlueprints } from './blueprints'
import { legacyApplications } from './legacyApplications'
import { templateArchitectureProfiles } from './templateArchitectureProfiles'
import { applicationTemplates, templateIds } from './templates'

const sources = import.meta.glob(['./legacyApplications.ts', './templates.ts', './activityMessages.ts'], {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

describe('legacyApplications (9.3)', () => {
  it('tiene 15 entradas con ids únicos', () => {
    expect(legacyApplications).toHaveLength(15)
    expect(new Set(legacyApplications.map((a) => a.id)).size).toBe(15)
  })
  it('cada ejemplo resuelve al reporte correspondiente a su tecnologia', () => {
    const folders = ['Cobol', 'Cobol', 'Cobol', 'Java', 'Java', 'Java', 'Oracle', 'Oracle', 'Vb6', 'Vb6', 'Net', 'Net', 'Php', 'Php', 'Vb6']
    expect(legacyApplications.map((app) => sampleReportUrl(app.technology))).toEqual(folders.map((folder) => `/qam/report/${folder}/pages/index.html`))
  })
  it('cubre las 6 pilas, las 4 complejidades y las 4 criticidades', () => {
    const stacks: LegacyTechnology[] = ['cobol-zos', 'java8-spring', 'oracle-forms', 'vb6-sqlserver', 'dotnet35', 'php5-mysql']
    const complexities: Complexity[] = ['low', 'medium', 'high', 'very-high']
    const criticalities: BusinessCriticality[] = ['low', 'medium', 'high', 'mission-critical']
    expect(new Set(legacyApplications.map((a) => a.technology))).toEqual(new Set(stacks))
    expect(new Set(legacyApplications.map((a) => a.complexity))).toEqual(new Set(complexities))
    expect(new Set(legacyApplications.map((a) => a.criticality))).toEqual(new Set(criticalities))
  })
  const t = tFor('es')
  it('cada entrada tiene todos los campos y una edad entera positiva', () => {
    legacyApplications.forEach((a) => {
      expect(t(a.nameKey).trim().length).toBeGreaterThan(0)
      expect(t(a.descriptionKey).trim().length).toBeGreaterThan(0)
      expect(a.version.trim().length).toBeGreaterThan(0)
      expect(Number.isInteger(a.ageYears) && a.ageYears > 0).toBe(true)
    })
  })
  it('incluye un nombre y una descripción muy largos (Req 19.10)', () => {
    expect(legacyApplications.some((a) => t(a.nameKey).length >= 80)).toBe(true)
    expect(legacyApplications.some((a) => t(a.descriptionKey).length >= 300)).toBe(true)
  })
  it('nombre y descripción son claves que existen en los tres idiomas (design 19.8)', () => {
    expectKeysResolveInAllLocales(legacyApplications.flatMap((a) => [a.nameKey, a.descriptionKey]), 'legacyApplications')
    expect(legacyApplications.map((a) => a.nameKey)).toEqual(legacyApplications.map((a) => `modernization.catalog.apps.${a.id}.name`))
  })
})

describe('templates (9.3)', () => {
  it('tiene las 8 plantillas del Req 7.1 en orden, sin duplicados', () => {
    const expected: TemplateId[] = ['crm', 'inventory', 'employees', 'expenses', 'sales-dashboard', 'documents', 'projects', 'customer-service']
    expect(applicationTemplates.map((t) => t.id)).toEqual(expected)
    expect(templateIds).toEqual(expected)
  })
  it('es consistente con perfiles de arquitectura y blueprints (sin fuentes duplicadas)', () => {
    for (const template of applicationTemplates) {
      const profile = templateArchitectureProfiles[template.id]
      const blueprint = templateBlueprints[template.id]
      // Hasta la fase 29 los blueprints conservan el texto es; el catálogo lo toma del diccionario.
      expect(tFor('es')(template.nameKey)).toBe(blueprint.title)
      expect(template.traits).toBe(profile.traits)
      expect(template.usageProfile).toBe(profile.usageProfile)
      expect(tFor('es')(template.descriptionKey)).toBe(blueprint.description)
    }
    expect(Object.keys(templateArchitectureProfiles).sort()).toEqual([...templateIds].sort())
    expect(Object.keys(templateBlueprints).sort()).toEqual([...templateIds].sort())
  })
  it('cada plantilla tiene nombre, descripción e icono válido y distinto', () => {
    applicationTemplates.forEach((template) => {
      expect(Object.hasOwn(ICON_MAP, template.iconKey)).toBe(true)
    })
    expectKeysResolveInAllLocales(applicationTemplates.flatMap((template) => [template.nameKey, template.descriptionKey]), 'templates')
    expect(new Set(applicationTemplates.map((t) => t.iconKey)).size).toBe(8)
  })
})

describe('activityMessages (9.3)', () => {
  it.each([
    ['evaluación', assessmentSteps, assessmentActivityKeys],
    ['generación', generationSteps, generationActivityKeys],
  ] as const)('%s: al menos dos variantes distintas por paso, con {name}', (_label, steps, keys) => {
    const record: Readonly<Record<string, readonly string[]>> = keys
    expect(Object.keys(record).sort()).toEqual(steps.map((s) => s.id).sort())
    for (const step of steps) {
      const variants = record[step.id] ?? []
      expect(variants.length).toBeGreaterThanOrEqual(2)
      expect(new Set(variants).size).toBe(variants.length)
      expectKeysResolveInAllLocales(variants, `activity ${step.id}`)
      for (const locale of ['es', 'en', 'pt-BR'] as const) {
        const texts = variants.map((key) => tFor(locale)(key as 'activity.assessment.read-source-code.m1', { name: '«N»' }))
        texts.forEach((text) => expect(text).toContain('«N»'))
        expect(new Set(texts).size).toBe(texts.length)
      }
    }
  })
})

describe('aislamiento (9.3)', () => {
  it('los módulos de datos no importan React', () => {
    for (const [file, text] of Object.entries(sources)) {
      expect(text, file).not.toMatch(/from\s+'react(-dom)?(\/[^']*)?'/)
    }
    expect(Object.keys(sources)).toHaveLength(3)
  })
})
