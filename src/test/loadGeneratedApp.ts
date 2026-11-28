/** Carga un documento generado en un iframe aislado de jsdom con scripts habilitados. */
export interface LoadedApp {
  doc: Document
  win: Window & typeof globalThis
  dispose: () => void
}

export function loadGeneratedApp(html: string): LoadedApp {
  const frame = document.createElement('iframe')
  document.body.appendChild(frame)
  const win = frame.contentWindow as (Window & typeof globalThis) | null
  const doc = frame.contentDocument
  if (!win || !doc) throw new Error('No se pudo crear el iframe de prueba')
  doc.open()
  doc.write(html)
  doc.close()
  return { doc, win, dispose: () => frame.remove() }
}