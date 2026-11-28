import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import type { CustomRequirements, ApplicationSource } from '@/types'
import { sourceKey } from './sourceKey'

const base = (): CustomRequirements => ({
  name: 'Mi app',
  description: 'Una descripción suficientemente larga',
  domain: 'finance',
  objectives: ['Objetivo uno'],
  features: ['Función'],
  userTypes: ['Analista'],
})
const custom = (requirements: CustomRequirements): ApplicationSource => ({ kind: 'custom', requirements })

describe('sourceKey', () => {
  it('usa template:<id> para las plantillas', () => {
    expect(sourceKey({ kind: 'template', templateId: 'crm' })).toBe('template:crm')
  })

  it('produce la misma clave para la misma entrada', () => {
    expect(sourceKey(custom(base()))).toBe(sourceKey(custom(base())))
    expect(sourceKey(custom(base()))).toMatch(/^custom:[0-9a-f]{14}$/)
  })

  it('cambia ante cualquier cambio de un campo', () => {
    const original = sourceKey(custom(base()))
    const variants: CustomRequirements[] = [
      { ...base(), name: 'Mi app 2' },
      { ...base(), description: 'Otra descripción suficientemente larga' },
      { ...base(), domain: 'retail' },
      { ...base(), domain: 'other', domainOther: 'Minería' },
      { ...base(), objectives: ['Objetivo dos'] },
      { ...base(), features: ['Función', 'Otra'] },
      { ...base(), userTypes: ['Gerente'] },
    ]
    const keys = variants.map((v) => sourceKey(custom(v)))
    keys.forEach((k) => expect(k).not.toBe(original))
    expect(new Set(keys).size).toBe(keys.length)
  })

  it('cambia con el texto del dominio libre', () => {
    const a = sourceKey(custom({ ...base(), domain: 'other', domainOther: 'Minería' }))
    const b = sourceKey(custom({ ...base(), domain: 'other', domainOther: 'Pesca' }))
    expect(a).not.toBe(b)
  })

  it('ignora domainOther cuando el dominio no es "other"', () => {
    expect(sourceKey(custom({ ...base(), domainOther: 'x' }))).toBe(sourceKey(custom(base())))
  })

  it('no depende de espacios alrededor ni de elementos vacíos', () => {
    const spaced: CustomRequirements = {
      name: '  Mi app ',
      description: '\n Una descripción suficientemente larga  ',
      domain: 'finance',
      objectives: [' Objetivo uno', '  '],
      features: ['Función  '],
      userTypes: ['  Analista'],
    }
    expect(sourceKey(custom(spaced))).toBe(sourceKey(custom(base())))
  })

  it('distingue la partición entre elementos de una lista', () => {
    const a = sourceKey(custom({ ...base(), features: ['ab', 'c'] }))
    const b = sourceKey(custom({ ...base(), features: ['a', 'bc'] }))
    expect(a).not.toBe(b)
  })

  it('una plantilla y un origen personalizado nunca comparten clave', () => {
    expect(sourceKey({ kind: 'template', templateId: 'crm' })).not.toBe(sourceKey(custom(base())))
  })

  it('es estable ante espacios (propiedad)', () => {
    fc.assert(
      fc.property(fc.string({ minLength: 1 }), fc.constantFrom('', ' ', '\t', '  \n'), (name, pad) => {
        const trimmed = name.trim()
        fc.pre(trimmed !== '')
        expect(sourceKey(custom({ ...base(), name: `${pad}${trimmed}${pad}` }))).toBe(
          sourceKey(custom({ ...base(), name: trimmed })),
        )
      }),
    )
  })
})