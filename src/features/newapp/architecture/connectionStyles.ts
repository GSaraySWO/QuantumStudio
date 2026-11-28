import type { ConnectionKind } from '@/types'

/**
 * Estilo de línea por tipo de conexión (design 11.3, Req 11.10). El significado se distingue por el trazo
 * y por la insignia numerada, no solo por el color. `double` dibuja dos líneas paralelas.
 */
export interface ConnectionStyle {
  dashArray?: string
  double?: boolean
  strokeWidth: number
  linecap?: 'round'
}

export const CONNECTION_STYLES: Readonly<Record<ConnectionKind, ConnectionStyle>> = {
  content: { strokeWidth: 2 },
  request: { dashArray: '8 5', strokeWidth: 2 },
  auth: { dashArray: '1 5', strokeWidth: 3, linecap: 'round' },
  data: { dashArray: '12 4 2 4', strokeWidth: 2 },
  ai: { double: true, strokeWidth: 5 },
}

/** Orden estable de los tipos en la leyenda. */
export const CONNECTION_KIND_ORDER: readonly ConnectionKind[] = ['content', 'request', 'auth', 'data', 'ai']
