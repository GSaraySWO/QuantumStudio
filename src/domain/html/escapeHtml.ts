const HTML_ESCAPES: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
  '`': '&#96;',
}

/**
 * Escapa `& < > " '` y acento grave para usar texto en nodos de texto y atributos HTML.
 * Función pura. `&` se reemplaza en la misma pasada que el resto, por lo que no hay doble escape.
 */
export function escapeHtml(text: string): string {
  return text.replace(/[&<>"'`]/g, (char) => HTML_ESCAPES[char] ?? char)
}
