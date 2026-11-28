import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { escapeHtml } from './escapeHtml'
import { serializeJsonForScript } from './serializeJsonForScript'

describe('escapeHtml', () => {
  it('neutraliza etiquetas <script>', () => {
    expect(escapeHtml('<script>alert(1)</script>')).toBe('&lt;script&gt;alert(1)&lt;/script&gt;')
  })

  it('escapa comillas dobles y simples', () => {
    expect(escapeHtml(`" onload="x`)).toBe('&quot; onload=&quot;x')
    expect(escapeHtml("' onclick='x")).toBe('&#39; onclick=&#39;x')
  })

  it('escapa ampersand sin doble escape', () => {
    expect(escapeHtml('A & B')).toBe('A &amp; B')
    expect(escapeHtml('&lt;')).toBe('&amp;lt;')
  })

  it('escapa el acento grave', () => {
    expect(escapeHtml('`x`')).toBe('&#96;x&#96;')
  })

  it('conserva texto sin caracteres especiales, incluidas tildes', () => {
    expect(escapeHtml('Gestión de Ñandú')).toBe('Gestión de Ñandú')
    expect(escapeHtml('')).toBe('')
  })

  it('la salida no contiene < " \' ni acento grave sin escapar (property test)', () => {
    fc.assert(
      fc.property(fc.string({ unit: 'binary' }), (s) => !/[<>"'`]/.test(escapeHtml(s))),
    )
  })

  it('solo introduce entidades válidas: & siempre inicia una entidad (property test)', () => {
    fc.assert(
      fc.property(fc.string({ unit: 'binary' }), (s) =>
        /^(?:[^&]|&(?:amp|lt|gt|quot|#39|#96);)*$/.test(escapeHtml(s)),
      ),
    )
  })
})

describe('serializeJsonForScript', () => {
  it('escapa </script> y <script> dentro de cadenas', () => {
    const out = serializeJsonForScript({ name: '</script><script>alert(1)</script>' })
    expect(out).not.toContain('</script')
    expect(out).not.toContain('<')
    expect(out).toContain('\\u003c/script\\u003e')
  })

  it('escapa & y > y conserva comillas como JSON válido', () => {
    const out = serializeJsonForScript({ a: 'A & B > "c" \'d\' `e`' })
    expect(out).not.toMatch(/[&>]/)
    expect(out).toContain('\\u0026')
    expect(out).toContain('\\"c\\"')
  })

  it('escapa U+2028 y U+2029', () => {
    const out = serializeJsonForScript('a\u2028b\u2029c')
    expect(out).toBe('"a\\u2028b\\u2029c"')
    expect(out).not.toMatch(/[\u2028\u2029]/)
  })

  it('el resultado se parsea al valor original', () => {
    const value = { n: 1, t: ['</script>', 'a\u2028b', '&<>'], nested: { ok: true, nada: null } }
    expect(JSON.parse(serializeJsonForScript(value))).toEqual(value)
  })

  it('serializa primitivos y lanza TypeError con valores no representables', () => {
    expect(serializeJsonForScript(null)).toBe('null')
    expect(serializeJsonForScript(42)).toBe('42')
    expect(() => serializeJsonForScript(undefined)).toThrow(TypeError)
    expect(() => serializeJsonForScript(() => 1)).toThrow(TypeError)
  })

  it('nunca contiene </script y hace ida y vuelta (property test)', () => {
    fc.assert(
      fc.property(fc.jsonValue(), fc.string({ unit: 'binary' }), (json, s) => {
        const value = { json, s: `${s}</script>` }
        const out = serializeJsonForScript(value)
        return (
          !/<\/script/i.test(out) &&
          !/[<>&\u2028\u2029]/.test(out) &&
          JSON.stringify(JSON.parse(out)) === JSON.stringify(value)
        )
      }),
    )
  })
})
