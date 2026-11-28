import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { assertNever } from './assertNever'
import { cn } from './cn'
import { slugify } from './slugify'

describe('slugify', () => {
  it('elimina tildes y diacríticos', () => {
    expect(slugify('Gestión de Inventario')).toBe('gestion-de-inventario')
    expect(slugify('Año Ñandú Über')).toBe('ano-nandu-uber')
  })

  it('reemplaza espacios y símbolos por un solo guion', () => {
    expect(slugify('  Mi   App  ')).toBe('mi-app')
    expect(slugify('CRM / Ventas & Más!!')).toBe('crm-ventas-mas')
    expect(slugify('--a--')).toBe('a')
  })

  it('devuelve cadena vacía con entrada vacía o sin caracteres alfanuméricos', () => {
    expect(slugify('')).toBe('')
    expect(slugify('   ')).toBe('')
    expect(slugify('¡¿?!')).toBe('')
  })

  it('conserva dígitos', () => {
    expect(slugify('Portal 2024')).toBe('portal-2024')
  })

  it('es idempotente y solo produce [a-z0-9-] (property test)', () => {
    fc.assert(
      fc.property(fc.string(), (s) => {
        const slug = slugify(s)
        return slugify(slug) === slug && /^([a-z0-9]+(-[a-z0-9]+)*)?$/.test(slug)
      }),
    )
  })
})

describe('assertNever', () => {
  it('lanza un error en tiempo de ejecución con el valor inesperado', () => {
    type Kind = 'a' | 'b'
    const describeKind = (k: Kind): string => {
      switch (k) {
        case 'a':
          return 'A'
        case 'b':
          return 'B'
        default:
          return assertNever(k)
      }
    }
    expect(describeKind('a')).toBe('A')
    // Se fuerza un valor fuera de la unión, como ocurriría con datos externos.
    expect(() => describeKind('c' as Kind)).toThrow(/no manejado: "c"/)
  })

  it('incluye el contexto y tolera valores no serializables', () => {
    const circular: Record<string, unknown> = {}
    circular.self = circular
    expect(() => assertNever(circular as never, 'acción')).toThrow(/^acción no manejado/)
    expect(() => assertNever(undefined as never)).toThrow(/valor no manejado: undefined/)
  })
})

describe('cn', () => {
  it('une clases, omite valores falsos y resuelve conflictos de Tailwind', () => {
    expect(cn('a', false, undefined, 'b')).toBe('a b')
    expect(cn('p-2', 'p-4')).toBe('p-4')
    expect(cn()).toBe('')
  })
})

