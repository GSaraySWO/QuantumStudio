/** Gramática de marcadores (design 19.4). Analizador sin dependencias. */

export type PlaceholderKind = 'text' | 'number' | 'percent' | 'date' | 'datetime' | 'usd' | 'duration' | 'list'

export const PLACEHOLDER_KINDS = ['number', 'percent', 'date', 'datetime', 'usd', 'duration', 'list'] as const

export interface PlaceholderToken {
  type: 'placeholder'
  name: string
  kind: PlaceholderKind
}

export type Token = string | PlaceholderToken

const NAME = /^[A-Za-z_][A-Za-z0-9_]*$/

/** Divide un texto en literales y marcadores. `{{` y `}}` son llaves literales. Lanza `SyntaxError` si el texto no es válido. */
export function parseMessage(text: string): Token[] {
  const tokens: Token[] = []
  let literal = ''
  let i = 0
  const flush = () => {
    if (literal) tokens.push(literal)
    literal = ''
  }
  while (i < text.length) {
    const ch = text[i]!
    const next = text[i + 1]
    if (ch === '{' && next === '{') {
      literal += '{'
      i += 2
    } else if (ch === '}' && next === '}') {
      literal += '}'
      i += 2
    } else if (ch === '{') {
      const end = text.indexOf('}', i + 1)
      if (end === -1) throw new SyntaxError(`Llave sin cerrar en el mensaje: ${text}`)
      const body = text.slice(i + 1, end)
      const [name, kind, ...extra] = body.split(':')
      if (!name || !NAME.test(name) || extra.length > 0) throw new SyntaxError(`Marcador inválido {${body}} en: ${text}`)
      if (kind !== undefined && !(PLACEHOLDER_KINDS as readonly string[]).includes(kind)) {
        throw new SyntaxError(`Tipo de marcador desconocido {${body}} en: ${text}`)
      }
      flush()
      tokens.push({ type: 'placeholder', name, kind: (kind as PlaceholderKind | undefined) ?? 'text' })
      i = end + 1
    } else if (ch === '}') {
      throw new SyntaxError(`Llave de cierre sin abrir en el mensaje: ${text}`)
    } else {
      literal += ch
      i += 1
    }
  }
  flush()
  return tokens
}

/** Marcadores de un texto como `nombre:tipo`, ordenados y sin repetir. Sirve para comparar idiomas. */
export function placeholderSignature(text: string): string[] {
  const set = new Set<string>()
  for (const token of parseMessage(text)) {
    if (typeof token !== 'string') set.add(`${token.name}:${token.kind}`)
  }
  return [...set].sort()
}
