import fc from 'fast-check'
import { catalogs } from '@/i18n/catalogs'
import type { Catalogs } from '@/i18n/translator'
import { placeholderSignature } from '@/i18n/placeholders'
import { checkCatalogs, describeProblems, expectKeysResolveInAllLocales, flattenCatalog, textsOf } from '@/test/localeFixtures'

describe('diccionarios: completitud y gramática (design 14.8)', () => {
  it('los tres idiomas están completos y sin problemas', () => {
    const problems = checkCatalogs(catalogs as unknown as Catalogs)
    expect(describeProblems(problems)).toBe('')
  })

  it('las claves de cada idioma coinciden con las de es', () => {
    const base = [...flattenCatalog(catalogs.es as never).keys()].sort()
    expect([...flattenCatalog(catalogs.en as never).keys()].sort()).toEqual(base)
    expect([...flattenCatalog(catalogs['pt-BR'] as never).keys()].sort()).toEqual(base)
  })

  it.each(['es', 'en', 'pt-BR'] as const)('%s no presenta avisos de demostración en la interfaz principal', (locale) => {
    const forbidden = /\b(?:simulaci[oó]n|simulaci[oó]nes|simulad[ao]s?|simulaç[aã]o|simulat(?:ion|ed|e)|demostraci[oó]n|demonstraç[aã]o|demonstration|demo|mock|prueba|teste|testing)\b/i
    for (const [key, leaf] of flattenCatalog(catalogs[locale])) {
      if (key === 'modernization.report.engine.simulated') continue
      for (const text of textsOf(leaf)) expect(text, `${locale}: ${key}`).not.toMatch(forbidden)
    }
  })

  it('expectKeysResolveInAllLocales acepta claves existentes y rechaza las que faltan', () => {
    expect(() => expectKeysResolveInAllLocales(['common.actions.retry'])).not.toThrow()
    expect(() => expectKeysResolveInAllLocales(['common.nope'])).toThrow(/common\.nope/)
  })
})

describe('el arnés detecta cada tipo de fallo', () => {
  const base = {
    a: 'Hola {name}',
    plural: { one: '{count} uno', other: '{count} otros' },
  }
  const make = (overrides: Record<string, unknown>): Catalogs => ({
    es: base,
    en: { ...base, ...overrides } as never,
    'pt-BR': base,
  })

  it('clave faltante', () => {
    const { a: _omitted, ...rest } = base
    void _omitted
    const problems = checkCatalogs({ es: base, en: rest as never, 'pt-BR': base })
    expect(problems).toContainEqual({ locale: 'en', key: 'a', kind: 'missing' })
  })
  it('clave adicional', () => {
    expect(checkCatalogs(make({ extra: 'x' }))).toContainEqual({ locale: 'en', key: 'extra', kind: 'extra' })
  })
  it('texto vacío', () => {
    expect(checkCatalogs(make({ a: '   ' }))).toContainEqual({ locale: 'en', key: 'a', kind: 'empty' })
  })
  it('marcadores distintos', () => {
    const problems = checkCatalogs(make({ a: 'Hello {other}' }))
    expect(problems.some((p) => p.kind === 'placeholders' && p.key === 'a')).toBe(true)
  })
  it('tipo de marcador distinto', () => {
    const problems = checkCatalogs(make({ a: 'Hello {name:number}' }))
    expect(problems.some((p) => p.kind === 'placeholders')).toBe(true)
  })
  it('plural sin other', () => {
    const problems = checkCatalogs(make({ plural: { one: '{count} one' } }))
    expect(problems.some((p) => p.key.startsWith('plural') && ['missing', 'extra', 'shape'].includes(p.kind))).toBe(true)
  })
  it('llaves desbalanceadas y HTML', () => {
    expect(checkCatalogs(make({ a: 'Hola {name' })).some((p) => p.kind === 'grammar')).toBe(true)
    expect(checkCatalogs(make({ a: 'Hola <b>{name}</b>' })).some((p) => p.kind === 'html')).toBe(true)
  })
  it('un texto idéntico entre idiomas es válido', () => {
    expect(checkCatalogs(make({}))).toEqual([])
  })
})

describe('extracción de marcadores', () => {
  it('es estable ante espacios y llaves escapadas', () => {
    fc.assert(
      fc.property(fc.string().filter((s) => !/[{}:]/.test(s)), (filler) => {
        const withSpaces = `  ${filler}  {name}  ${filler}`
        const escaped = `${filler} {{x}} {name} ${filler}`
        expect(placeholderSignature(withSpaces)).toEqual(['name:text'])
        expect(placeholderSignature(escaped)).toEqual(['name:text'])
      }),
    )
  })
})
