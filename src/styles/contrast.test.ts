import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

/**
 * Task 4.1 (Req 13.8, 18.5): contraste WCAG calculado a partir de los valores reales de globals.css.
 * Texto normal >= 4.5:1. Texto grande y componentes de UI >= 3:1.
 */
const css = readFileSync(resolve(process.cwd(), 'src/styles/globals.css'), 'utf-8')
const root = css.slice(css.indexOf(':root'), css.indexOf('}', css.indexOf(':root')))

function hsl(name: string): [number, number, number] {
  const match = new RegExp(`--${name}:\\s*([\\d.]+)\\s+([\\d.]+)%\\s+([\\d.]+)%`).exec(root)
  if (!match) throw new Error(`Falta el token HSL --${name}`)
  return [Number(match[1]), Number(match[2]), Number(match[3])]
}

function rgb(name: string): [number, number, number] {
  const [h, s, l] = hsl(name)
  const sat = s / 100
  const light = l / 100
  const a = sat * Math.min(light, 1 - light)
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    return light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }
  return [f(0), f(8), f(4)]
}

function luminance([r, g, b]: [number, number, number]): number {
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

function contrast(fg: string, bg: string): number {
  const [a, b] = [luminance(rgb(fg)), luminance(rgb(bg))]
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

const NORMAL = 4.5
const LARGE_OR_UI = 3

const SURFACES = ['background', 'surface', 'muted', 'card'] as const

/** Texto sobre superficies. */
const TEXT_ON_SURFACE: Array<[string, readonly string[]]> = [
  ['foreground', SURFACES],
  ['navy-900', SURFACES],
  ['muted-foreground', SURFACES],
  ['primary', SURFACES],
  ['accent-ai', SURFACES],
  ['accent-cyan', SURFACES],
  ['success', SURFACES],
  ['warning', SURFACES],
  ['destructive', SURFACES],
]

/** Insignias y elementos activos: acento sobre su fondo suave (badge.tsx, ScenarioCard, MobileNav). */
const ACCENT_ON_SOFT: Array<[string, string]> = [
  ['primary', 'primary-soft'],
  ['accent-ai', 'accent-ai-soft'],
  ['accent-cyan', 'accent-cyan-soft'],
  ['success', 'success-soft'],
  ['warning', 'warning-soft'],
]

/** Texto blanco sobre fondos de color (design 13.4). */
const WHITE_ON: string[] = ['primary', 'navy-900', 'accent-ai', 'destructive']

describe('Contraste de tokens (Req 13.8, 18.5)', () => {
  describe('texto normal >= 4.5:1 sobre superficies', () => {
    const cases = TEXT_ON_SURFACE.flatMap(([fg, bgs]) => bgs.map((bg) => [fg, bg] as const))
    it.each(cases)('--%s sobre --%s', (fg, bg) => {
      expect(contrast(fg, bg)).toBeGreaterThanOrEqual(NORMAL)
    })
  })

  describe('acento sobre fondo suave >= 4.5:1', () => {
    it.each(ACCENT_ON_SOFT)('--%s sobre --%s', (fg, bg) => {
      expect(contrast(fg, bg)).toBeGreaterThanOrEqual(NORMAL)
    })
  })

  describe('texto blanco sobre color >= 4.5:1', () => {
    it.each(WHITE_ON)('--primary-foreground sobre --%s', (bg) => {
      const fg = bg === 'destructive' ? 'destructive-foreground' : 'primary-foreground'
      expect(contrast(fg, bg)).toBeGreaterThanOrEqual(NORMAL)
    })
  })

  describe('anillo de foco >= 3:1 (componente de UI)', () => {
    it.each([...SURFACES, 'primary-soft'])('--ring sobre --%s', (bg) => {
      expect(contrast('ring', bg)).toBeGreaterThanOrEqual(LARGE_OR_UI)
    })
    it('el anillo usa el mismo color que el token primary', () => {
      expect(hsl('ring')).toEqual(hsl('primary'))
    })
  })

  it('texto secundario cumple 4.5:1 sobre blanco y slate-50 (design 13.4)', () => {
    expect(contrast('muted-foreground', 'background')).toBeGreaterThanOrEqual(NORMAL)
    expect(contrast('muted-foreground', 'surface')).toBeGreaterThanOrEqual(NORMAL)
  })

  it('la función de contraste coincide con valores WCAG conocidos', () => {
    expect(contrast('foreground', 'background')).toBeGreaterThan(17)
    expect(contrast('background', 'background')).toBeCloseTo(1, 5)
  })

  describe('límites de controles >= 3:1 (WCAG 1.4.11)', () => {
    // Combinaciones reales: Input, Textarea, SelectTrigger y botón outline (control.ts) sobre cada superficie donde se colocan.
    it.each([...SURFACES, 'primary-soft'])('--input (borde de control) sobre --%s', (bg) => {
      expect(contrast('input', bg)).toBeGreaterThanOrEqual(LARGE_OR_UI)
    })
    it.each(['background', 'surface', 'card'])('borde de error --destructive sobre --%s', (bg) => {
      expect(contrast('destructive', bg)).toBeGreaterThanOrEqual(LARGE_OR_UI)
    })
    it.each(['background', 'surface', 'card'])('borde hover --primary sobre --%s', (bg) => {
      expect(contrast('primary', bg)).toBeGreaterThanOrEqual(LARGE_OR_UI)
    })
    it.each(['background', 'surface'])('indicador de progreso --primary sobre la pista --muted y --%s', (bg) => {
      expect(contrast('primary', 'muted')).toBeGreaterThanOrEqual(LARGE_OR_UI)
      expect(contrast('primary', bg)).toBeGreaterThanOrEqual(LARGE_OR_UI)
    })
    it('el texto de marcador de posición (--muted-foreground) cumple 4.5:1 sobre el fondo del control', () => {
      expect(contrast('muted-foreground', 'background')).toBeGreaterThanOrEqual(NORMAL)
    })
  })
  describe('divisores decorativos', () => {
    it('--border se mantiene sutil y separado de --input', () => {
      expect(contrast('border', 'background')).toBeLessThan(LARGE_OR_UI)
      expect(hsl('border')).not.toEqual(hsl('input'))
    })
  })
})
