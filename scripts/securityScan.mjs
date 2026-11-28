#!/usr/bin/env node
/**
 * Escaneo de seguridad (tarea 16.5, Req 19.6, 19.7, 10.5): busca secretos, credenciales y URLs externas
 * en el código fuente y en `dist`. Uso: `node scripts/securityScan.mjs [directorio ...]` (por defecto `src` y `dist`).
 * Sale con código 1 si encuentra algo.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { extname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const TEXT_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.mjs', '.css', '.html', '.json', '.svg', '.map'])
const SKIP_DIRECTORIES = new Set(['node_modules', '.git'])
/** Los archivos de prueba contienen cadenas a propósito (por ejemplo, patrones de ataque). */
const isTestFile = (path) => /\.test\.(ts|tsx)$/.test(path) || path.includes(`${join('src', 'test')}`)

const SECRET_PATTERNS = [
  { name: 'AWS access key id', regex: /\b(AKIA|ASIA)[0-9A-Z]{16}\b/ },
  { name: 'AWS secret access key', regex: /aws_secret_access_key\s*[=:]\s*\S+/i },
  { name: 'clave privada', regex: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { name: 'token de acceso', regex: /\b(ghp|gho|ghs)_[A-Za-z0-9]{30,}\b/ },
  { name: 'contenido de .env', regex: /^\s*(AWS_[A-Z_]+|[A-Z_]*(SECRET|PASSWORD|TOKEN))=\S+/m },
]

/**
 * Cadenas permitidas: no son solicitudes de red. Son espacios de nombres XML (SVG, MathML), enlaces de documentación
 * dentro de mensajes de error de React y React Router, y localhost.
 */
const ALLOWED_URL = /^https?:\/\/(www\.w3\.org\/|react\.dev\/errors|reactrouter\.com\/|localhost\b|127\.0\.0\.1)/
const URL_REGEX = /https?:\/\/[^\s"'`)<>\\]+/g

function* walk(directory) {
  for (const entry of readdirSync(directory)) {
    if (SKIP_DIRECTORIES.has(entry)) continue
    const path = join(directory, entry)
    if (statSync(path).isDirectory()) yield* walk(path)
    else if (TEXT_EXTENSIONS.has(extname(path))) yield path
  }
}

export function scanDirectories(directories, root = process.cwd()) {
  const findings = []
  for (const directory of directories) {
    const absolute = resolve(root, directory)
    if (!existsSync(absolute)) continue
    for (const file of walk(absolute)) {
      if (isTestFile(file)) continue
      const text = readFileSync(file, 'utf8')
      const shown = relative(root, file)
      for (const { name, regex } of SECRET_PATTERNS) {
        if (regex.test(text)) findings.push({ file: shown, kind: name })
      }
      for (const match of text.matchAll(URL_REGEX)) {
        if (!ALLOWED_URL.test(match[0])) findings.push({ file: shown, kind: 'URL externa', detail: match[0] })
      }
    }
  }
  return findings
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const targets = process.argv.slice(2)
  const findings = scanDirectories(targets.length > 0 ? targets : ['src', 'dist'])
  if (findings.length > 0) {
    console.error('Se encontraron posibles secretos o URLs externas:')
    for (const finding of findings) console.error(`  ${finding.file}: ${finding.kind}${finding.detail ? ` (${finding.detail})` : ''}`)
    process.exit(1)
  }
  console.log('Escaneo de seguridad sin hallazgos.')
}

