import { describe, expect, it } from 'vitest'
import { tFor } from '@/test/localeFixtures'
import { stepNameKey } from './stepKeys'
import { assessmentSteps } from './assessmentSteps'
import { generationSteps } from './generationSteps'

describe('assessmentSteps', () => {
  it('tiene los 8 pasos en el orden del requisito 5.2', () => {
    expect(assessmentSteps.map((s) => s.id)).toEqual([
      'read-source-code',
      'read-documentation',
      'understand-architecture',
      'evaluate-dependencies',
      'evaluate-rules',
      'identify-technical-debt',
      'generate-recommendations',
      'generate-report',
    ])
  })
  it('cada id tiene su nombre en español en el diccionario', () => {
    assessmentSteps.forEach((s) => expect(tFor('es')(stepNameKey('assessment', s.id)).trim()).not.toBe(''))
  })
  it('los pesos son enteros positivos que suman 100', () => {
    expect(assessmentSteps.every((s) => Number.isInteger(s.weight) && s.weight > 0)).toBe(true)
    expect(assessmentSteps.reduce((t, s) => t + s.weight, 0)).toBe(100)
  })
})

describe('generationSteps', () => {
  it('tiene los 10 pasos en el orden del requisito 9.2', () => {
    expect(generationSteps.map((s) => s.id)).toEqual([
      'analyze-requirements',
      'define-architecture',
      'design-data',
      'generate-synthetic-data',
      'create-screens',
      'implement-logic',
      'refine-ux',
      'validate-functionality',
      'generate-application',
      'prepare-cloud-architecture',
    ])
  })
  it('cada id tiene su nombre en español en el diccionario', () => {
    generationSteps.forEach((s) => expect(tFor('es')(stepNameKey('generation', s.id)).trim()).not.toBe(''))
  })
  it('los pesos son enteros positivos que suman 100', () => {
    expect(generationSteps.every((s) => Number.isInteger(s.weight) && s.weight > 0)).toBe(true)
    expect(generationSteps.reduce((t, s) => t + s.weight, 0)).toBe(100)
  })
})