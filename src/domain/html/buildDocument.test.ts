import { describe, expect, it } from 'vitest'
import { generatedAppEs } from './catalogs/es'
import { minimalBlueprint } from '@/test/htmlFixtures'
import { findExternalReferences } from '@/test/selfContained'
import { buildDocument } from './buildDocument'
import { RUNTIME_SCRIPT } from './runtimeScript'
import { buildStyles, safeAccent } from './styles'

const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html')

describe('buildDocument (6.1)', () => {
  const html = buildDocument(minimalBlueprint())
  const doc = parse(html)

  it('empieza con doctype y declara lang="es"', () => {
    expect(html.startsWith('<!doctype html>')).toBe(true)
    expect(doc.documentElement.getAttribute('lang')).toBe('es')
  })

  it('incluye charset y viewport', () => {
    expect(doc.querySelector('meta[charset]')?.getAttribute('charset')).toBe('utf-8')
    expect(doc.querySelector('meta[name="viewport"]')?.getAttribute('content')).toBe('width=device-width, initial-scale=1')
  })

  it('incluye una CSP que bloquea la red', () => {
    const csp = doc.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content') ?? ''
    expect(csp).toContain("default-src 'none'")
    expect(csp).not.toMatch(/connect-src|https?:/)
  })

  it('el título contiene el nombre escapado', () => {
    expect(html).toContain('<title>Mi &lt;App&gt; &amp; &quot;Co&quot;</title>')
    expect(doc.title).toBe('Mi <App> & "Co"')
  })

  it('muestra el aviso visible de aplicación simulada', () => {
    expect(doc.querySelector('.mock-banner')?.textContent).toBe(generatedAppEs.banner)
  })

  it('tiene una sola estructura html, head y body, con una región por vista', () => {
    expect(doc.querySelectorAll('html')).toHaveLength(1)
    expect(doc.querySelectorAll('head')).toHaveLength(1)
    expect(doc.querySelectorAll('body')).toHaveLength(1)
    expect(doc.querySelectorAll('section[data-view]')).toHaveLength(3)
    expect(doc.querySelectorAll('nav button')).toHaveLength(3)
    expect(doc.querySelectorAll('section[data-view] [data-body]')).toHaveLength(3)
  })

  it('es determinista', () => {
    expect(buildDocument(minimalBlueprint())).toBe(html)
  })
})

describe('estilos y runtime (6.2)', () => {
  it('el CSS es mobile first con puntos de quiebre en 768 y 1024', () => {
    const css = buildStyles('#112233')
    expect(css).toContain('@media (min-width:768px)')
    expect(css).toContain('@media (min-width:1024px)')
    expect(css).toContain('--accent:#112233')
    expect(css.indexOf('.kpis,.cards{display:grid;grid-template-columns:1fr')).toBeGreaterThan(-1)
  })

  it('solo acepta colores #rrggbb como acento', () => {
    expect(safeAccent('#abcdef')).toBe('#abcdef')
    expect(safeAccent('red;}</style><script>')).toBe('#1d4ed8')
    expect(buildStyles('red;}</style>')).not.toContain('</style><')
  })

  it('el documento no hace referencia a recursos externos ni a la red', () => {
    expect(findExternalReferences(buildDocument(minimalBlueprint()))).toEqual([])
  })

  it('el detector de recursos externos reconoce cada patrón prohibido', () => {
    const samples = ['http://a', 'https://a', '//cdn.x', 'url(x)', '@import x', 'fetch(1)', 'new XMLHttpRequest()', 'new WebSocket(1)', '<link rel=x>', '<img src=x>', '<script src=x>']
    samples.forEach((s) => expect(findExternalReferences(s)).not.toEqual([]))
  })

  it('el runtime no usa innerHTML, eval ni manejadores en línea', () => {
    expect(RUNTIME_SCRIPT).not.toMatch(/innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|new Function/)
    expect(buildDocument(minimalBlueprint())).not.toMatch(/\son[a-z]+=/i)
  })
})