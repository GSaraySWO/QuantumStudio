/** Patrones que no deben aparecer en una aplicación generada autocontenida (Req 10.5, design 10.2). */
export const EXTERNAL_RESOURCE_PATTERNS: readonly [string, RegExp][] = [
  ['http:', /http:/i],
  ['https:', /https:/i],
  ['// (URL relativa al protocolo)', /\/\//],
  ['url(', /url\(/i],
  ['@import', /@import/i],
  ['fetch', /\bfetch\b/],
  ['XMLHttpRequest', /XMLHttpRequest/],
  ['WebSocket', /WebSocket/],
  ['<link>', /<link\b/i],
  ['<img src>', /<img\b[^>]*\bsrc\s*=/i],
  ['<script src>', /<script\b[^>]*\bsrc\s*=/i],
]

/** Devuelve los nombres de los patrones prohibidos que aparecen en el documento. */
export function findExternalReferences(html: string): string[] {
  return EXTERNAL_RESOURCE_PATTERNS.filter(([, pattern]) => pattern.test(html)).map(([name]) => name)
}