import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import config from '../../tailwind.config'

const css = readFileSync(resolve(process.cwd(), 'src/styles/globals.css'), 'utf-8')
const root = css.slice(css.indexOf(':root'), css.indexOf('}', css.indexOf(':root')))

/** Tokens de design 13.4. Se usan los nombres de shadcn: foreground = text, muted-foreground = text-muted, destructive = danger. */
const COLOR_TOKENS = [
  'background',
  'foreground',
  'surface',
  'muted',
  'muted-foreground',
  'border',
  'navy-900',
  'primary',
  'primary-foreground',
  'accent-ai',
  'accent-cyan',
  'success',
  'warning',
  'destructive',
  'ring',
] as const

function variable(name: string): { value: string; hex?: string } {
  const match = new RegExp(`--${name}:\\s*([^;]+);(?:\\s*/\\*\\s*(#[0-9A-Fa-f]{6}))?`).exec(root)
  if (!match?.[1]) throw new Error(`Falta el token --${name}`)
  return { value: match[1].trim(), hex: match[2] }
}

function hslToHex(value: string): string {
  const [h = 0, s = 0, l = 0] = value.match(/[\d.]+/g)?.map(Number) ?? []
  const sat = s / 100
  const light = l / 100
  const a = sat * Math.min(light, 1 - light)
  const channel = (n: number) => {
    const k = (n + h / 30) % 12
    const c = light - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))
    return Math.round(c * 255)
      .toString(16)
      .padStart(2, '0')
  }
  return `#${channel(0)}${channel(8)}${channel(4)}`.toUpperCase()
}

describe('Design tokens (design 13.4)', () => {
  it.each(COLOR_TOKENS)('define --%s como HSL', (name) => {
    expect(variable(name).value).toMatch(/^\d+(\.\d+)?\s+\d+(\.\d+)?%\s+\d+(\.\d+)?%$/)
  })

  it.each(COLOR_TOKENS.filter((name) => variable(name).hex))('--%s coincide con su hex documentado', (name) => {
    const { value, hex } = variable(name)
    const expected = hex!.toUpperCase()
    const actual = hslToHex(value)
    const diff = [1, 3, 5].map((i) => Math.abs(parseInt(actual.slice(i, i + 2), 16) - parseInt(expected.slice(i, i + 2), 16)))
    expect(Math.max(...diff), `${name}: ${actual} vs ${expected}`).toBeLessThanOrEqual(2)
  })

  it('define radio y sombras', () => {
    for (const name of ['radius', 'shadow-card', 'shadow-raised']) expect(variable(name).value).not.toBe('')
  })

  it('mapea los tokens de color en la configuración de Tailwind', () => {
    const colors = config.theme?.extend?.colors as Record<string, unknown>
    for (const name of ['background', 'foreground', 'surface', 'border', 'ring', 'accent-ai', 'accent-cyan', 'success', 'warning']) {
      expect(colors, name).toHaveProperty(name)
    }
    expect(colors).toHaveProperty('navy')
    expect(colors).toHaveProperty('primary')
    expect(colors).toHaveProperty('destructive')
  })

  it('usa solo la pila de fuentes del sistema', () => {
    const sans = (config.theme?.extend?.fontFamily as { sans: string[] }).sans.join(' ')
    expect(sans).toContain('system-ui')
    expect(css).not.toMatch(/@font-face|@import|https?:\/\//)
  })
})
