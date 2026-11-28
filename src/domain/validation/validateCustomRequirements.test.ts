import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { tFor } from '@/test/localeFixtures'
import type { CustomRequirementsDraft } from '@/types'
import { customRequirementsRules as rules } from './customRequirementsRules'
import {
  toCustomRequirements,
  validateCustomRequirements,
  validateList,
  validateName,
} from './validateCustomRequirements'
const esText = tFor('es')

const rep = (n: number, ch = 'a') => ch.repeat(n)
const validDraft = (): CustomRequirementsDraft => ({
  name: 'Mi aplicación',
  description: rep(30),
  domain: 'finance',
  domainOther: '',
  objectives: ['Objetivo uno'],
  features: ['Función'],
  userTypes: ['Analista'],
})
const withPatch = (patch: Partial<CustomRequirementsDraft>) => ({ ...validDraft(), ...patch })

describe('customRequirementsRules', () => {
  it('coincide con los límites de los requisitos 8.3 a 8.9', () => {
    expect(rules.name).toEqual({ min: 3, max: 60 })
    expect(rules.description).toEqual({ min: 20, max: 500 })
    expect(rules.domainOther).toEqual({ min: 3, max: 50 })
    expect(rules.objectives).toEqual({ minItems: 1, maxItems: 5, item: { min: 5, max: 120 } })
    expect(rules.features).toEqual({ minItems: 1, maxItems: 10, item: { min: 3, max: 80 } })
    expect(rules.userTypes).toEqual({ minItems: 1, maxItems: 6, item: { min: 3, max: 40 } })
  })
})

describe('validateCustomRequirements: campos de texto en los límites', () => {
  const cases: [string, 'name' | 'description', { min: number; max: number }][] = [
    ['nombre', 'name', rules.name],
    ['descripción', 'description', rules.description],
  ]
  it.each(cases)('%s: mínimo-1, mínimo, máximo y máximo+1', (_label, field, { min, max }) => {
    const errorFor = (n: number) => validateCustomRequirements(withPatch({ [field]: rep(n) })).errors[field]
    expect(errorFor(min - 1)?.code).toBe('tooShort')
    expect(errorFor(min)).toBeUndefined()
    expect(errorFor(max)).toBeUndefined()
    expect(errorFor(max + 1)?.code).toBe('tooLong')
  })

  it('dominio libre "other": mínimo-1, mínimo, máximo y máximo+1', () => {
    const errorFor = (n: number) =>
      validateCustomRequirements(withPatch({ domain: 'other', domainOther: rep(n) })).errors.domainOther
    expect(errorFor(2)?.code).toBe('tooShort')
    expect(errorFor(3)).toBeUndefined()
    expect(errorFor(50)).toBeUndefined()
    expect(errorFor(51)?.code).toBe('tooLong')
  })

  it('el dominio libre solo se exige con "other"', () => {
    expect(validateCustomRequirements(withPatch({ domain: 'finance', domainOther: '' })).valid).toBe(true)
    expect(validateCustomRequirements(withPatch({ domain: 'other', domainOther: '' })).errors.domainOther?.code).toBe('required')
  })

  it('exige elegir un dominio', () => {
    expect(validateCustomRequirements(withPatch({ domain: '' })).errors.domain?.code).toBe('required')
  })

  it('mide la longitud después de recortar', () => {
    expect(validateName(`  ${rep(3)}  `)).toBeUndefined()
    expect(validateName(`  ${rep(2)}  `)?.code).toBe('tooShort')
    expect(validateName(`  ${rep(60)}  `)).toBeUndefined()
  })

  it('trata los valores con solo espacios como vacíos', () => {
    const { errors } = validateCustomRequirements(withPatch({ name: '   ', description: '\t\n ' }))
    expect(errors.name?.code).toBe('required')
    expect(errors.description?.code).toBe('required')
  })
})

describe('validateCustomRequirements: listas', () => {
  const fields = ['objectives', 'features', 'userTypes'] as const
  const mk = (n: number, len: number) =>
    Array.from({ length: n }, (_, i) => `${String.fromCharCode(97 + i)}${rep(len - 1, 'x')}`)

  it.each(fields)('%s: tamaño mínimo-1, mínimo, máximo y máximo+1', (field) => {
    const { minItems, maxItems, item } = rules[field]
    const run = (n: number) => validateCustomRequirements(withPatch({ [field]: mk(n, item.min) })).errors[field]
    expect(run(minItems - 1)?.list?.code).toBe('tooFewItems')
    expect(run(minItems)).toBeUndefined()
    expect(run(maxItems)).toBeUndefined()
    expect(run(maxItems + 1)?.list?.code).toBe('tooManyItems')
  })

  it.each(fields)('%s: longitud del elemento mínimo-1, mínimo, máximo y máximo+1', (field) => {
    const { item } = rules[field]
    const run = (n: number) => validateList(field, [rep(n)])?.items[0]
    expect(run(item.min - 1)?.code).toBe('tooShort')
    expect(run(item.min)).toBeUndefined()
    expect(run(item.max)).toBeUndefined()
    expect(run(item.max + 1)?.code).toBe('tooLong')
  })

  it.each(fields)('%s: una fila vacía o con espacios es un error de la fila', (field) => {
    const result = validateList(field, ['   ', rep(rules[field].item.min)])
    expect(result?.items[0]?.code).toBe('required')
    expect(result?.items[1]).toBeUndefined()
  })

  it.each(fields)('%s: rechaza duplicados sin distinguir mayúsculas ni espacios', (field) => {
    const base = rep(rules[field].item.min, 'ñ')
    const result = validateList(field, [base, ` ${base.toLocaleUpperCase('es')} `, `${base}z`])
    expect(result?.items.map((i) => i?.code)).toEqual([undefined, 'duplicate', undefined])
  })

  it('una lista vacía es un error de tamaño', () => {
    expect(validateCustomRequirements(withPatch({ objectives: [] })).errors.objectives?.list?.code).toBe('tooFewItems')
  })

  it('un borrador completo y válido no tiene errores', () => {
    expect(validateCustomRequirements(validDraft())).toEqual({ valid: true, errors: {} })
  })

  it('reporta todos los campos inválidos a la vez', () => {
    const { valid, errors } = validateCustomRequirements({
      name: '', description: '', domain: '', domainOther: '', objectives: [], features: [], userTypes: [],
    })
    expect(valid).toBe(false)
    expect(Object.keys(errors).sort()).toEqual(['description', 'domain', 'features', 'name', 'objectives', 'userTypes'])
  })
})

describe('mensajes en español', () => {
  it('existe un mensaje para cada código de error', () => {
    expect(esText('errors.validation.tooShort', { min: 3 })).toContain('3')
    expect(esText('errors.validation.tooLong', { max: 60 })).toContain('60')
    expect(esText('errors.validation.tooFewItems', { min: 1 })).toContain('1')
    expect(esText('errors.validation.tooManyItems', { max: 5 })).toContain('5')
    expect(esText('errors.validation.required')).not.toBe('')
    expect(esText('errors.validation.duplicate')).not.toBe('')
  })
})

describe('toCustomRequirements', () => {
  it('recorta textos y descarta elementos vacíos', () => {
    const result = toCustomRequirements(
      withPatch({ name: '  Hola  ', objectives: [' Uno aaa ', '  ', 'Dos bbb'], domainOther: 'ignorado' }),
    )
    expect(result).toEqual({
      name: 'Hola',
      description: rep(30),
      domain: 'finance',
      objectives: ['Uno aaa', 'Dos bbb'],
      features: ['Función'],
      userTypes: ['Analista'],
    })
  })

  it('conserva domainOther recortado solo con el dominio "other"', () => {
    expect(toCustomRequirements(withPatch({ domain: 'other', domainOther: '  Minería ' }))?.domainOther).toBe('Minería')
  })

  it('devuelve null sin dominio', () => {
    expect(toCustomRequirements(withPatch({ domain: '' }))).toBeNull()
  })

  it('es idempotente (propiedad)', () => {
    const draftArb = fc.record({
      name: fc.string(),
      description: fc.string(),
      domain: fc.constantFrom('finance', 'other', 'retail' as const),
      domainOther: fc.string(),
      objectives: fc.array(fc.string(), { maxLength: 6 }),
      features: fc.array(fc.string(), { maxLength: 6 }),
      userTypes: fc.array(fc.string(), { maxLength: 6 }),
    })
    fc.assert(
      fc.property(draftArb, (draft) => {
        const once = toCustomRequirements(draft)
        expect(once).not.toBeNull()
        if (once) expect(toCustomRequirements(once)).toEqual(once)
      }),
    )
  })

  it('el resultado de un borrador válido siempre valida', () => {
    const result = toCustomRequirements(withPatch({ name: '  Mi app  ' }))
    expect(result && validateCustomRequirements({ ...result, domainOther: result.domainOther ?? '' }).valid).toBe(true)
  })
})
describe('problemas de validación como códigos (tarea 22.2, Req 25.10, D24)', () => {
  it('cada problema es un ValidationIssue con campo, código y parámetros crudos', () => {
    const { errors } = validateCustomRequirements(withPatch({ name: 'ab', objectives: [] }))
    expect(errors.name).toEqual({ field: 'name', code: 'tooShort', params: { min: 3, max: 60 } })
    expect(errors.objectives?.list).toEqual({ field: 'objectives', code: 'tooFewItems', params: { min: 1, max: 5 } })
    expect(validateList('features', ['abc', 'abc'])?.items[1]).toEqual({ field: 'features', code: 'duplicate' })
  })
  it('los duplicados se detectan en forma NFC y sin depender del idioma', () => {
    const composed = 'Gestión'
    const decomposed = 'Gestio\u0301n'
    expect(validateList('features', [composed, decomposed.toUpperCase()])?.items[1]?.code).toBe('duplicate')
    expect(validateList('features', ['İstanbul', 'i̇stanbul'])?.items[1]?.code).toBe('duplicate')
  })
  it('propiedad: el resultado no contiene texto y se resuelve igual en los tres idiomas', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 70 }), fc.array(fc.string({ maxLength: 20 }), { maxLength: 6 }), (name, features) => {
        const result = validateCustomRequirements(withPatch({ name, features }))
        expect(JSON.stringify(result)).toBe(JSON.stringify(validateCustomRequirements(withPatch({ name, features }))))
        const issues = [result.errors.name, result.errors.features?.list, ...(result.errors.features?.items ?? [])].filter((issue) => issue !== undefined)
        for (const locale of ['es', 'en', 'pt-BR'] as const) {
          for (const issue of issues) expect(tFor(locale).error(issue).length).toBeGreaterThan(0)
        }
      }),
      { numRuns: 50 },
    )
  })
})
