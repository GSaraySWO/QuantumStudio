/**
 * Único importador de `content/locales/**` (design 19.2). Importa de forma estática los tres diccionarios,
 * de modo que forman parte del paquete inicial y cambiar de idioma no carga nada (Req 24.5).
 */
import { en } from '@/content/locales/en'
import { es } from '@/content/locales/es'
import { ptBR } from '@/content/locales/pt-BR'
import type { Locale } from '@/types/i18n'
import type { Messages } from './messages'

/** La paridad de estructura entre idiomas la comprueba `tsc` (Req 24.11). */
export type CatalogOf = Record<Locale, Messages>

export const catalogs: CatalogOf = { es, en, 'pt-BR': ptBR }
