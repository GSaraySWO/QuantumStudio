import { onMissingTranslation, setMissingTranslationHandler } from '../missing'
import { parseMessage, placeholderSignature } from '../placeholders'
import { createTranslator, type Catalogs } from '../translator'
import { errorKeyFor } from '../errors'

describe('analizador de marcadores', () => {
  it('rechaza llaves sin cerrar, sin abrir, nombres y tipos inválidos', () => {
    expect(() => parseMessage('Hola {name')).toThrow(SyntaxError)
    expect(() => parseMessage('Hola name}')).toThrow(SyntaxError)
    expect(() => parseMessage('{1abc}')).toThrow(SyntaxError)
    expect(() => parseMessage('{a:b:c}')).toThrow(SyntaxError)
    expect(() => parseMessage('{a:money}')).toThrow(SyntaxError)
  })
  it('firma ordenada y sin duplicados', () => {
    expect(placeholderSignature('{b:number} {a} {b:number}')).toEqual(['a:text', 'b:number'])
  })
})

describe('manejador de textos faltantes', () => {
  afterEach(() => {
    setMissingTranslationHandler((key, locale) => {
      throw new Error(`Falta la traducción "${key}" en ${locale}`)
    })
  })
  it('el manejador por defecto avisa una sola vez por clave en desarrollo', () => {
    setMissingTranslationHandler(null)
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    onMissingTranslation('x.y', 'en')
    onMissingTranslation('x.y', 'en')
    expect(warn).toHaveBeenCalledTimes(import.meta.env.DEV ? 1 : 0)
    warn.mockRestore()
  })
  it('se puede sustituir', () => {
    const handler = vi.fn()
    setMissingTranslationHandler(handler)
    onMissingTranslation('a', 'pt-BR')
    expect(handler).toHaveBeenCalledWith('a', 'pt-BR')
  })
})

describe('formateadores por defecto del traductor', () => {
  const catalogs: Catalogs = {
    es: { k: '{n:number}|{p:percent}|{d:date}|{dt:datetime}|{c:usd}|{ms:duration}|{l:list}', errors: { generic: 'G' } },
    en: {},
    'pt-BR': {},
  }
  it('convierten a texto simple', () => {
    const t = createTranslator(catalogs, 'es') as unknown as (k: string, p: object) => string
    expect(t('k', { n: 1, p: 2, d: 'D', dt: 'DT', c: 150, ms: 3, l: ['a', 'b'] })).toBe('1|2%|D|DT|1.50 USD|3 ms|a, b')
  })
  it('un único valor en un marcador de lista se trata como lista de uno', () => {
    const t = createTranslator(catalogs, 'es') as unknown as (k: string, p: object) => string
    expect(t('k', { n: 1, p: 2, d: 'D', dt: 'DT', c: 0, ms: 3, l: 'solo' })).toContain('|solo')
  })
  it('sin errors.generic devuelve texto vacío en lugar de la clave', () => {
    const t = createTranslator({ es: {}, en: {}, 'pt-BR': {} }, 'en') as unknown as (k: string) => string
    expect(t('missing.key')).toBe('')
  })
  it('errorKeyFor distingue servicio y validación', () => {
    expect(errorKeyFor({ code: 'A' })).toBe('errors.service.A')
    expect(errorKeyFor({ code: 'B', field: 'name' })).toBe('errors.validation.B')
  })
})

describe('errorRef e isMessageKey', () => {
  it('apunta a la clave del error, conserva parámetros y usa errors.generic para un código desconocido', async () => {
    const { errorRef } = await import('../errorRef')
    const { isMessageKey } = await import('../catalogKeys')
    expect(errorRef({ code: 'NETWORK' })).toEqual({ key: 'errors.service.NETWORK' })
    expect(errorRef({ code: 'tooShort', field: 'name', params: { min: 3 } })).toEqual({ key: 'errors.validation.tooShort', params: { min: 3 } })
    expect(errorRef({ code: 'NO_EXISTE' })).toEqual({ key: 'errors.generic' })
    expect(isMessageKey('common.loading')).toBe(true)
    expect(isMessageKey('common')).toBe(false)
    expect(isMessageKey(42)).toBe(false)
    expect(isMessageKey('modernization.catalog.count')).toBe(true)
  })
})
