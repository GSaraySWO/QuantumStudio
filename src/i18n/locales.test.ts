import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { DEFAULT_LOCALE, FALLBACK_LOCALE, LOCALES, LOCALE_INFO, LOCALE_LIST, isLocale } from './locales'

const INVALID_VALUES: unknown[] = [undefined, null, 0, 1, true, {}, [], ['es'], 'EN', 'pt', 'pt-br', 'es-CL', 'en-US', '', ' es']

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) return sourceFiles(path)
    return /\.(ts|tsx)$/.test(name) && !/\.test\.(ts|tsx)$/.test(name) ? [path] : []
  })
}

describe('Registro de idiomas (design 19.1)', () => {
  it('define exactamente es, en y pt-BR', () => {
    expect(LOCALES).toEqual(['es', 'en', 'pt-BR'])
  })
  it('el idioma por defecto y el de respaldo son es', () => {
    expect(DEFAULT_LOCALE).toBe('es')
    expect(FALLBACK_LOCALE).toBe('es')
  })
  it('el registro tiene nombre nativo y etiqueta Intl por idioma', () => {
    expect(LOCALE_INFO).toEqual({
      es: { id: 'es', nativeName: 'Español', intlTag: 'es-CL' },
      en: { id: 'en', nativeName: 'English', intlTag: 'en-US' },
      'pt-BR': { id: 'pt-BR', nativeName: 'Português (Brasil)', intlTag: 'pt-BR' },
    })
    expect(LOCALE_LIST.map((info) => info.id)).toEqual([...LOCALES])
  })
  it('isLocale acepta solo los tres valores exactos', () => {
    for (const locale of LOCALES) expect(isLocale(locale)).toBe(true)
    for (const value of INVALID_VALUES) expect(isLocale(value)).toBe(false)
  })
  it('el idioma inicial no depende del idioma del navegador (Req 24.4)', () => {
    vi.spyOn(window.navigator, 'language', 'get').mockReturnValue('en-US')
    vi.spyOn(window.navigator, 'languages', 'get').mockReturnValue(['en-US', 'pt-BR'])
    expect(DEFAULT_LOCALE).toBe('es')
    vi.restoreAllMocks()
  })
  it('ningún código fuente lee navigator.language ni navigator.languages', () => {
    const offenders = sourceFiles(join(process.cwd(), 'src')).filter((file) =>
      /navigator\s*\.\s*languages?\b/.test(readFileSync(file, 'utf8')),
    )
    expect(offenders).toEqual([])
  })
})
