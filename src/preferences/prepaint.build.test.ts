import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { colorSchemeMock } from '@/test/colorSchemeMock'
import { LOCALE_STORAGE_KEY, THEME_STORAGE_KEY } from './constants'
import { initializePreferences, getPublishedSnapshot, resetPublishedSnapshot } from './initialPreferences'

/** Prueba de humo del script de pre-pintado construido (tarea 20.5). Se omite si aún no existe `dist`. */
const dist = resolve(process.cwd(), 'dist')
const assets = join(dist, 'assets')
const script = existsSync(assets) ? readdirSync(assets).find((f) => /^prepaint-.*\.js$/.test(f)) : undefined
const root = document.documentElement

function resetDom() {
  resetPublishedSnapshot()
  root.classList.remove('dark')
  delete root.dataset.theme
  root.style.colorScheme = ''
  root.lang = ''
  localStorage.clear()
}

function domState() {
  return {
    dark: root.classList.contains('dark'),
    theme: root.dataset.theme,
    scheme: root.style.colorScheme,
    lang: root.lang,
  }
}

describe.skipIf(!script)('script de pre-pintado construido', () => {
  beforeEach(resetDom)
  afterEach(resetDom)

  const cases: Array<[string, Record<string, string>, boolean]> = [
    ['sin preferencias, sistema oscuro', {}, true],
    ['tema claro guardado, sistema oscuro', { [THEME_STORAGE_KEY]: 'light' }, true],
    ['tema oscuro e inglés guardados', { [THEME_STORAGE_KEY]: 'dark', [LOCALE_STORAGE_KEY]: 'en' }, false],
    ['valores inválidos', { [THEME_STORAGE_KEY]: 'x', [LOCALE_STORAGE_KEY]: 'zz' }, false],
  ]

  it.each(cases)('produce el mismo resultado que initializePreferences(): %s', (_name, stored, systemDark) => {
    colorSchemeMock({ dark: systemDark })
    for (const [key, value] of Object.entries(stored)) localStorage.setItem(key, value)

    ;(0, eval)(readFileSync(join(assets, script!), 'utf8'))
    const fromScript = { dom: domState(), snapshot: getPublishedSnapshot() }

    const classic = readFileSync(join(assets, script!), 'utf8')
    expect(classic).not.toMatch(/^\s*(import|export)\s/m)

    resetPublishedSnapshot()
    root.classList.remove('dark')
    delete root.dataset.theme
    root.style.colorScheme = ''
    root.lang = ''
    initializePreferences()
    expect(fromScript.dom).toEqual(domState())
    expect(fromScript.snapshot).toEqual(getPublishedSnapshot())
  })

  it('index.html referencia el script antes de la hoja de estilos y no tiene scripts en línea', () => {
    const html = readFileSync(join(dist, 'index.html'), 'utf8')
    const scriptTag = html.indexOf(`/assets/${script}`)
    expect(scriptTag).toBeGreaterThan(-1)
    expect(scriptTag).toBeLessThan(html.indexOf('rel="stylesheet"'))
    expect(html).toContain('name="color-scheme" content="light dark"')
    const tags = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)]
    for (const [, attrs, body] of tags) {
      expect(attrs).toContain('src=')
      expect(body?.trim()).toBe('')
    }
    const tag = /<script\b([^>]*\/assets\/prepaint[^>]*)>/.exec(html)?.[1] ?? ''
    expect(tag).not.toMatch(/type="module"|async|defer/)
  })
})
