/** Blueprint: datos puros que describen una aplicación generada (design 10.1). Sin dependencias de React. */

/** Los cuatro tipos de vista que renderiza el runtime incrustado. */
export type ViewKind = 'dashboard' | 'table' | 'form' | 'cards'

export type CellValue = string | number
export type DataRow = Record<string, CellValue>

export interface ColumnSpec {
  key: string
  label: string
}

export interface KpiSpec {
  label: string
  value: string
}

export type FormFieldType = 'text' | 'number' | 'select'

export interface FormFieldSpec {
  /** Clave de la columna de la colección a la que se agrega el valor. */
  key: string
  label: string
  type: FormFieldType
  required?: boolean
  /** Solo para `select`. */
  options?: string[]
}

export interface ViewSpec {
  id: string
  /** Texto de la navegación. */
  label: string
  kind: ViewKind
  title: string
  description?: string
  /** Colección de `dataset` sobre la que actúa la vista. */
  collection?: string
  /** dashboard */
  kpis?: KpiSpec[]
  /** dashboard: columna que se muestra en la lista de registros recientes. */
  listKey?: string
  /** table */
  columns?: ColumnSpec[]
  searchable?: boolean
  sortable?: boolean
  /** table: columna por la que se filtra con una lista desplegable. */
  filterKey?: string
  /** form */
  fields?: FormFieldSpec[]
  /** cards */
  cardTitleKey?: string
  cardTextKey?: string
  cardBadgeKey?: string
}

export interface Blueprint {
  /** Nombre de la aplicación. */
  title: string
  description: string
  domainLabel: string
  /** Color `#rrggbb`. */
  accent: string
  /** Al menos 3 vistas. */
  views: ViewSpec[]
  dataset: Record<string, DataRow[]>
  userTypes: string[]
  features: string[]
}

/** Textos del runtime, tomados del catálogo de la aplicación generada y enviados como datos. */
export interface RuntimeLabels {
  search: string
  searchPlaceholder: string
  filterAll: string
  sortBy: string
  results: string
  noResults: string
  save: string
  required: string
  saved: string
  select: string
  recent: string
}