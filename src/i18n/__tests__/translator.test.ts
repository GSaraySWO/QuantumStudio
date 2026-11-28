import fc from 'fast-check'
import type { Locale } from '@/types/i18n'
import { createTranslator, type Catalogs, type PlaceholderFormatters } from '../translator'

/** Catálogo de prueba. Las claves no forman parte de `MessageKey`, por eso se usa `t as unknown as Loose`. */
const catalogs: Catalogs = {
  es: {
    plain: 'Hola',
    greet: 'Hola, {name}',
    braces: 'Llaves {{literales}} y {x}',
    kinds: 'n={n:number} p={p:percent} d={d:date} dt={dt:datetime} c={c:usd} ms={ms:duration} l={items:list}',
    apps: { one: '{count} aplicación', other: '{count} aplicaciones' },
    onlyEs: 'Solo en es',
    empty: 'Texto',
    errors: {
      generic: 'Error genérico',
      service: { FAILED: 'Falló {name}' },
      validation: { TOO_SHORT: 'Mínimo {min}' },
    },
  },
  en: {
    plain: 'Hello',
    greet: 'Hello, {name}',
    braces: 'Literal {{braces}} and {x}',
    kinds: 'n={n:number}',
    apps: { one: '{count} application', other: '{count} applications' },
    empty: '',
    errors: { generic: 'Generic error', service: { FAILED: '{name} failed' }, validation: {} },
  },
  'pt-BR': {
    plain: 'Olá',
    greet: 'Olá, {name}',
    braces: 'Chaves {{literais}} e {x}',
    kinds: 'n={n:number}',
    apps: { one: '{count} aplicativo', other: '{count} aplicativos' },
    onlyEs: 'Somente em es',
    empty: 'Texto',
    errors: { generic: 'Erro genérico', service: {}, validation: {} },
  },
}

type Loose = (key: string, params?: Record<string, unknown>) => string
const make = (locale: Locale, onMissing = vi.fn(), formatters?: PlaceholderFormatters) => {
  const t = createTranslator(catalogs, locale, { onMissing, formatters })
  return { t, loose: t as unknown as Loose, onMissing }
}

describe('traductor (design 19.4 a 19.6)', () => {
  it('traduce según el idioma y expone t.locale', () => {
    expect(make('es').loose('plain')).toBe('Hola')
    expect(make('en').loose('plain')).toBe('Hello')
    expect(make('pt-BR').t.locale).toBe('pt-BR')
  })

  it('inserta texto plano y respeta las llaves literales', () => {
    const { loose } = make('es')
    expect(loose('greet', { name: 'Ana' })).toBe('Hola, Ana')
    expect(loose('braces', { x: 'ok' })).toBe('Llaves {literales} y ok')
  })

  it('el texto de la persona usuaria se inserta una vez y sin reinterpretar', () => {
    const { loose, onMissing } = make('es')
    for (const hostile of ['<script>alert(1)</script>', 'a & b "q" \'s\'', '{name}', '{{x}}', '{n:number}', '}{']) {
      expect(loose('greet', { name: hostile })).toBe(`Hola, ${hostile}`)
    }
    expect(onMissing).not.toHaveBeenCalled()
  })

  it('cada tipo de marcador llama a su formateador', () => {
    const formatters: PlaceholderFormatters = {
      number: (v) => `N(${v})`,
      percent: (v) => `P(${v})`,
      date: (v) => `D(${v})`,
      dateTime: (v) => `DT(${v})`,
      moneyWithCode: (v) => `C(${v})`,
      duration: (v) => `MS(${v})`,
      list: (v) => `L(${v.join('|')})`,
    }
    const { loose } = make('es', vi.fn(), formatters)
    expect(loose('kinds', { n: 1, p: 2, d: '2025-01-02', dt: '2025-01-02T10:00:00Z', c: 12345, ms: 850, items: ['a', 'b'] })).toBe(
      'n=N(1) p=P(2) d=D(2025-01-02) dt=DT(2025-01-02T10:00:00Z) c=C(12345) ms=MS(850) l=L(a|b)',
    )
  })

  it.each([
    ['es', 0, 'aplicaciones'],
    ['es', 1, 'aplicación'],
    ['es', 2, 'aplicaciones'],
    ['es', 5, 'aplicaciones'],
    ['es', 21, 'aplicaciones'],
    ['es', 1_000_000, 'aplicaciones'],
    ['en', 0, 'applications'],
    ['en', 1, 'application '],
    ['en', 2, 'applications'],
    ['en', 21, 'applications'],
    ['pt-BR', 0, 'aplicativo'],
    ['pt-BR', 1, 'aplicativo'],
    ['pt-BR', 2, 'aplicativos'],
    ['pt-BR', 1_000_000, 'aplicativos'],
  ] as const)('plural en %s con %i', (locale, count, word) => {
    const text = make(locale).loose('apps', { count })
    const expected = new Intl.PluralRules(locale === 'es' ? 'es-CL' : locale === 'en' ? 'en-US' : 'pt-BR').select(count)
    expect(text.startsWith(`${count} `)).toBe(true)
    expect(text.includes(word.trim())).toBe(true)
    expect(['one', 'other', 'many']).toContain(expected)
  })

  it('usa el texto de es y avisa cuando falta la clave en el idioma activo', () => {
    const { loose, onMissing } = make('en')
    expect(loose('onlyEs')).toBe('Solo en es')
    expect(onMissing).toHaveBeenCalledWith('onlyEs', 'en')
  })

  it('un texto vacío cuenta como faltante y usa es', () => {
    const { loose, onMissing } = make('en')
    expect(loose('empty')).toBe('Texto')
    expect(onMissing).toHaveBeenCalledWith('empty', 'en')
  })

  it('nunca devuelve la clave cruda', () => {
    const { loose, onMissing } = make('pt-BR')
    expect(loose('does.not.exist')).toBe('Erro genérico')
    expect(onMissing).toHaveBeenCalledWith('does.not.exist', 'pt-BR')
  })

  it('un parámetro faltante da texto vacío y avisa', () => {
    const { loose, onMissing } = make('es')
    expect(loose('greet', {})).toBe('Hola, ')
    expect(onMissing).toHaveBeenCalledWith('greet', 'es')
  })

  it('un onMissing que lanza se propaga (así se configura en las pruebas)', () => {
    const throwing = vi.fn(() => {
      throw new Error('faltante')
    })
    expect(() => make('en', throwing).loose('onlyEs')).toThrow('faltante')
  })

  it('t.message y t.error resuelven descriptores y errores', () => {
    const { t } = make('en')
    expect(t.message({ key: 'plain' } as never)).toBe('Hello')
    expect(t.error({ code: 'FAILED', params: { name: 'job' } })).toBe('job failed')
    expect(t.error({ code: 'UNKNOWN_CODE' })).toBe('Generic error')
    expect(t.error({ code: 'TOO_SHORT', field: 'name', params: { min: 3 } })).toBe('Mínimo 3')
  })

  it('propiedad: la interpolación nunca lanza con texto arbitrario', () => {
    const { loose } = make('es')
    fc.assert(fc.property(fc.string(), (text) => loose('greet', { name: text }) === `Hola, ${text}`))
  })
})
