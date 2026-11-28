/**
 * Plugin de Vite que genera el script de pre-pintado (design 23.3).
 *
 * `src/preferences/prepaint.ts` solo llama a `initializePreferences()`. Este plugin lo compila como un script
 * clásico (IIFE) del mismo origen y lo inserta, bloqueante, al inicio de `<head>`, antes de la hoja de estilos.
 * No hay script en línea, recurso externo ni hash de CSP. En desarrollo se sirve el mismo módulo.
 */
import { createHash } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { build, type Plugin } from 'vite'

const ENTRY = fileURLToPath(new URL('./src/preferences/prepaint.ts', import.meta.url))
const SRC = fileURLToPath(new URL('./src', import.meta.url))

export function prepaintPlugin(): Plugin {
  let fileName = ''
  let isBuild = false
  return {
    name: 'quantum-studio:prepaint',
    configResolved(config) {
      isBuild = config.command === 'build'
    },
    async buildStart() {
      if (!isBuild) return
      const result = await build({
        configFile: false,
        logLevel: 'silent',
        publicDir: false,
        resolve: { alias: { '@': SRC } },
        build: {
          write: false,
          minify: true,
          target: 'es2019',
          lib: { entry: ENTRY, formats: ['iife'], name: 'QuantumPrepaint', fileName: () => 'prepaint.js' },
        },
      })
      const outputs = (Array.isArray(result) ? result : [result]).flatMap((entry) =>
        'output' in entry ? entry.output : [],
      )
      const chunk = outputs.find((output) => output.type === 'chunk')
      if (!chunk || chunk.type !== 'chunk') throw new Error('No se pudo generar el script de pre-pintado')
      const hash = createHash('sha256').update(chunk.code).digest('hex').slice(0, 8)
      fileName = `assets/prepaint-${hash}.js`
      this.emitFile({ type: 'asset', fileName, source: chunk.code })
    },
    transformIndexHtml: {
      order: 'post',
      handler() {
        if (isBuild) {
          // Script clásico y bloqueante: sin `type="module"`, `async` ni `defer`.
          return [{ tag: 'script', attrs: { src: `/${fileName}` }, injectTo: 'head-prepend' }]
        }
        return [{ tag: 'script', attrs: { type: 'module', src: '/src/preferences/prepaint.ts' }, injectTo: 'head-prepend' }]
      },
    },
  }
}
