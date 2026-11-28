import { parseDemoConfig } from './demoConfig'

describe('parseDemoConfig: fallos de servicios completos', () => {
  it.each([
    ['html', 'html'],
    ['arquitectura', 'architecture'],
    ['costos', 'cost'],
    ['catalogo', 'catalog'],
    ['plantillas', 'templates'],
    ['informe', 'report'],
  ] as const)('?fallo=%s falla una vez el servicio %s', (name, target) => {
    expect(parseDemoConfig(`?fallo=${name}`)).toEqual({ failures: [{ target, mode: 'once' }] })
    expect(parseDemoConfig(`?fallo=${name}:siempre`)).toEqual({ failures: [{ target, mode: 'always' }] })
  })

  it('ignora variantes inválidas', () => {
    expect(parseDemoConfig('?fallo=html:3')).toEqual({})
    expect(parseDemoConfig('?fallo=html:siempre:x')).toEqual({})
    expect(parseDemoConfig('?fallo=desconocido')).toEqual({})
  })
})
