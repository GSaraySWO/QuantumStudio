/** Constructor del documento HTML autocontenido (design 10.2, Req 10.4 a 10.6, 10.16, 10.18). */
import { generatedAppEs } from './catalogs/es'
import type { Blueprint, RuntimeLabels } from './blueprint'
import { escapeHtml } from './escapeHtml'
import { RUNTIME_SCRIPT } from './runtimeScript'
import { serializeJsonForScript } from './serializeJsonForScript'
import { buildStyles } from './styles'

/** Sin acceso a red: solo estilos y scripts incrustados e imágenes `data:` (design 10.2). */
const CSP = "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:"

const labels: RuntimeLabels = {
  search: generatedAppEs.search,
  searchPlaceholder: generatedAppEs.searchPlaceholder,
  filterAll: generatedAppEs.filterAll,
  sortBy: generatedAppEs.sortBy,
  results: generatedAppEs.results,
  noResults: generatedAppEs.noResults,
  save: generatedAppEs.save,
  required: generatedAppEs.required,
  saved: generatedAppEs.saved,
  select: generatedAppEs.select,
  recent: generatedAppEs.recent,
}

/**
 * Función pura y determinista: el mismo blueprint produce la misma cadena.
 * Todo texto del blueprint se escapa con `escapeHtml` (nodos HTML) o `serializeJsonForScript` (datos).
 */
export function buildDocument(blueprint: Blueprint): string {
  const title = escapeHtml(blueprint.title)
  const nav = blueprint.views
    .map((v) => `<button type="button" data-nav="${escapeHtml(v.id)}">${escapeHtml(v.label)}</button>`)
    .join('')
  const sections = blueprint.views
    .map(
      (v) =>
        `<section class="view" data-view="${escapeHtml(v.id)}" aria-labelledby="h-${escapeHtml(v.id)}" hidden>` +
        `<h2 id="h-${escapeHtml(v.id)}">${escapeHtml(v.title)}</h2>` +
        (v.description ? `<p class="lead">${escapeHtml(v.description)}</p>` : '') +
        `<div data-body></div></section>`,
    )
    .join('')
  const data = serializeJsonForScript({
    views: blueprint.views,
    dataset: blueprint.dataset,
    labels,
  })
  return (
    `<!doctype html>\n<html lang="es">\n<head>\n<meta charset="utf-8">\n` +
    `<meta name="viewport" content="width=device-width, initial-scale=1">\n` +
    `<meta http-equiv="Content-Security-Policy" content="${escapeHtml(CSP)}">\n` +
    `<title>${title}</title>\n<style>${buildStyles(blueprint.accent)}</style>\n</head>\n<body>\n` +
    `<div class="mock-banner" role="note">${escapeHtml(generatedAppEs.banner)}</div>\n` +
    `<header class="app-header"><h1>${title}</h1><p>${escapeHtml(blueprint.domainLabel)}. ${escapeHtml(blueprint.description)}</p></header>\n` +
    `<nav class="app-nav" aria-label="${escapeHtml(generatedAppEs.navLabel)}">${nav}</nav>\n` +
    `<main>${sections}<noscript><p>${escapeHtml(generatedAppEs.noScript)}</p></noscript></main>\n` +
    `<script type="application/json" id="app-data">${data}</script>\n` +
    `<script>${RUNTIME_SCRIPT}</script>\n</body>\n</html>\n`
  )
}