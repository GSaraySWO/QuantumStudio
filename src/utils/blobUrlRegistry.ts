/**
 * Registro de URLs de Blob de las aplicaciones generadas (design 9.2, Req 10.10 a 10.14).
 * Mantiene una URL por aplicación mientras el HTML no cambie y revoca con temporizadores propios, de modo que
 * cerrar la sección no cancela la espera que necesita la pestaña nueva para cargar el documento.
 */
export interface ObjectUrlApi {
  createObjectURL: (blob: Blob) => string
  revokeObjectURL: (url: string) => void
}

export const DEFAULT_REVOKE_DELAY_MS = 30_000
export const HTML_MIME_TYPE = 'text/html;charset=utf-8'

interface Entry {
  url: string
  html: string
  timer: ReturnType<typeof setTimeout> | null
}

export class BlobUrlRegistry {
  private readonly entries = new Map<string, Entry>()

  constructor(
    private readonly api: ObjectUrlApi = URL,
    private readonly defaultDelayMs: number = DEFAULT_REVOKE_DELAY_MS,
  ) {}

  /** Una URL por aplicación: reutiliza la existente si el HTML es el mismo y revoca la anterior si cambió. */
  getOrCreateUrl(id: string, html: string): string {
    const existing = this.entries.get(id)
    if (existing && existing.html === html) {
      this.clearTimer(existing)
      return existing.url
    }
    if (existing) this.revokeNow(id)
    const url = this.api.createObjectURL(new Blob([html], { type: HTML_MIME_TYPE }))
    this.entries.set(id, { url, html, timer: null })
    return url
  }

  /** Programa la revocación. Una llamada nueva reemplaza el temporizador anterior. */
  revokeAfter(id: string, delayMs: number = this.defaultDelayMs): void {
    const entry = this.entries.get(id)
    if (!entry) return
    this.clearTimer(entry)
    entry.timer = setTimeout(() => this.revokeNow(id), delayMs)
  }

  revokeNow(id: string): void {
    const entry = this.entries.get(id)
    if (!entry) return
    this.clearTimer(entry)
    this.api.revokeObjectURL(entry.url)
    this.entries.delete(id)
  }

  revokeAll(): void {
    for (const id of [...this.entries.keys()]) this.revokeNow(id)
  }

  /** Cantidad de URLs vivas (pruebas). */
  get size(): number {
    return this.entries.size
  }

  private clearTimer(entry: Entry): void {
    if (entry.timer !== null) {
      clearTimeout(entry.timer)
      entry.timer = null
    }
  }
}

/** Instancia de la aplicación. Se revoca todo al cerrar o recargar la página. */
export const blobUrlRegistry = new BlobUrlRegistry()
if (typeof window !== 'undefined') window.addEventListener('pagehide', () => blobUrlRegistry.revokeAll())
