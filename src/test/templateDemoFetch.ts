import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const originalFetch = globalThis.fetch

/** Sirve los documentos reales de public en las pruebas jsdom, que no arrancan Vite. */
export const templateDemoFetch: typeof fetch = async (input, options) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
  const match = /^\/qsd\/(\d{2}_[a-z_]+\.html)$/.exec(url)
  if (!match) return originalFetch(input, options)
  options?.signal?.throwIfAborted()
  return new Response(readFileSync(resolve(process.cwd(), 'public', 'qsd', match[1]!), 'utf8'))
}
