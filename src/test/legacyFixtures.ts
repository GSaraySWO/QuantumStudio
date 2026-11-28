/**
 * Aplicaciones heredadas mínimas para pruebas de UI y estado, sin importar el módulo de mocks.
 * Nombre y descripción son claves reales del diccionario (design 19.8); `testAppName` resuelve el texto `es`.
 */
import type { LegacyApplication } from '@/types'
import { tFor } from './localeFixtures'
export const testLegacyApps: LegacyApplication[] = [
  { id: 'app-1', nameKey: 'modernization.catalog.apps.legacy-11.name', descriptionKey: 'modernization.catalog.apps.legacy-11.description', technology: 'cobol-zos', version: '4.2', ageYears: 28, complexity: 'very-high', criticality: 'mission-critical' },
  { id: 'app-2', nameKey: 'modernization.catalog.apps.legacy-05.name', descriptionKey: 'modernization.catalog.apps.legacy-05.description', technology: 'java8-spring', version: '2.1', ageYears: 9, complexity: 'medium', criticality: 'high' },
  { id: 'app-3', nameKey: 'modernization.catalog.apps.legacy-09.name', descriptionKey: 'modernization.catalog.apps.legacy-09.description', technology: 'vb6-sqlserver', version: '6.0', ageYears: 22, complexity: 'high', criticality: 'medium' },
]
/** Nombre visible de una aplicación en el idioma indicado (por defecto, es). */
export const testAppName = (app: LegacyApplication, locale: 'es' | 'en' | 'pt-BR' = 'es') => tFor(locale)(app.nameKey)
export const testAppDescription = (app: LegacyApplication, locale: 'es' | 'en' | 'pt-BR' = 'es') => tFor(locale)(app.descriptionKey)
