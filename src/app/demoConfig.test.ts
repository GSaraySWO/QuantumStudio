import { describe, expect, it } from 'vitest'
import { parseDemoConfig } from './demoConfig'

describe('parseDemoConfig (9.7)', () => {
  it('sin parámetros devuelve una configuración vacía (se aplican los valores por defecto)', () => {
    expect(parseDemoConfig('')).toEqual({})
    expect(parseDemoConfig('?otra=1')).toEqual({})
  })
  it('?fallo=evaluacion:5 falla una vez el quinto paso de la evaluación', () => {
    expect(parseDemoConfig('?fallo=evaluacion:5')).toEqual({ failures: [{ target: 'assessment', stepId: 'evaluate-rules', mode: 'once' }] })
  })
  it('?fallo=generacion:10 falla una vez el décimo paso de la generación', () => {
    expect(parseDemoConfig('?fallo=generacion:10')).toEqual({ failures: [{ target: 'generation', stepId: 'prepare-cloud-architecture', mode: 'once' }] })
  })
  it('acepta los extremos, el sufijo :siempre y varios parámetros', () => {
    expect(parseDemoConfig('?fallo=evaluacion:1').failures?.[0]?.stepId).toBe('read-source-code')
    expect(parseDemoConfig('?fallo=evaluacion:8').failures?.[0]?.stepId).toBe('generate-report')
    expect(parseDemoConfig('?fallo=generacion:3:siempre').failures).toEqual([{ target: 'generation', stepId: 'design-data', mode: 'always' }])
    expect(parseDemoConfig('?fallo=evaluacion:2&fallo=generacion:4').failures).toHaveLength(2)
    expect(parseDemoConfig('?fallo=EVALUACION:2').failures).toHaveLength(1)
  })
  it('?velocidad=2 define el factor de velocidad', () => {
    expect(parseDemoConfig('?velocidad=2')).toEqual({ speedFactor: 2 })
    expect(parseDemoConfig('?velocidad=1.5')).toEqual({ speedFactor: 1.5 })
    expect(parseDemoConfig('?velocidad=10')).toEqual({ speedFactor: 10 })
  })
  it('combina fallo y velocidad y acepta URLSearchParams', () => {
    expect(parseDemoConfig(new URLSearchParams('fallo=evaluacion:5&velocidad=2'))).toEqual({
      failures: [{ target: 'assessment', stepId: 'evaluate-rules', mode: 'once' }],
      speedFactor: 2,
    })
  })
  it.each([
    '?fallo=',
    '?fallo=evaluacion',
    '?fallo=evaluacion:0',
    '?fallo=evaluacion:9',
    '?fallo=generacion:11',
    '?fallo=evaluacion:-1',
    '?fallo=evaluacion:1.5',
    '?fallo=evaluacion:abc',
    '?fallo=otro:1',
    '?fallo=evaluacion:2:nunca',
    '?fallo=evaluacion:2:siempre:x',
    '?velocidad=',
    '?velocidad=0',
    '?velocidad=-2',
    '?velocidad=abc',
    '?velocidad=2x',
    '?velocidad=11',
    '?velocidad=Infinity',
    '?velocidad=NaN',
  ])('ignora el valor inválido %s', (search) => {
    expect(parseDemoConfig(search)).toEqual({})
  })
  it('ignora solo los valores inválidos y conserva los válidos', () => {
    expect(parseDemoConfig('?fallo=xx:1&fallo=evaluacion:3&velocidad=abc')).toEqual({
      failures: [{ target: 'assessment', stepId: 'understand-architecture', mode: 'once' }],
    })
  })
})
