import type { MessageKey } from '@/i18n/keys'
/** Tipos de idioma, tema y mensajes (design 18.3, 19.1, 20.1; Req 22.5). Sin React ni servicios. */
/** Idiomas admitidos. `es` es el idioma por defecto y de respaldo (Req 24.1, 24.3). */
export type Locale = 'es' | 'en' | 'pt-BR'
/** Preferencia de tema elegida por la persona usuaria (Req 23.1). */
export type ThemePreference = 'light' | 'dark' | 'system'
/** Tema aplicado después de resolver `system` contra el sistema operativo. */
export type ResolvedTheme = 'light' | 'dark'
/** Única información que Quantum Studio guarda en el navegador (Req 28.1). */
export interface UserPreferences {
  theme: ThemePreference
  locale: Locale
}
/** Datos de un idioma en el registro (design 19.1). */
export interface LocaleInfo {
  id: Locale
  /** Nombre del idioma en su propio idioma, que se muestra en el selector. */
  nativeName: string
  /** Etiqueta BCP 47 que se usa solo con `Intl` (Req 26). */
  intlTag: string
}
/**
 * Referencia a un texto traducible por su clave, por ejemplo el nombre de una aplicación del catálogo.
 * Se usa como parámetro {name} para que un nombre del catálogo se muestre en el idioma activo.
 */
export interface MessageRef {
  readonly key: MessageKey
  /** Parámetros del texto referido, si los necesita (por ejemplo, el mensaje de un error). */
  readonly params?: MessageParams
}
/** Texto visible que puede ser literal (texto de la persona usuaria o nombre técnico) o una referencia traducible. */
export type DisplayText = string | MessageRef
/** Valor serializable de un parámetro de mensaje. Nunca está formateado para un idioma (Req 25.3). */
export type MessageParam = string | number | readonly string[] | MessageRef
export type MessageParams = Readonly<Record<string, MessageParam>>
/** Mensaje sin texto resuelto: una clave estable y parámetros crudos (Req 25.2). */
export interface MessageDescriptor<K extends MessageKey = MessageKey> {
  key: K
  params?: MessageParams
}
/** Problema de validación de un campo: código estable y parámetros crudos (Req 25.10). */
export interface ValidationIssue {
  field: string
  code: string
  params?: MessageParams
}
