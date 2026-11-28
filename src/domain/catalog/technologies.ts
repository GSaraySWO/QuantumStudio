/** Nombres técnicos de las pilas del catálogo (Req 4.1). Son nombres de producto y no se traducen (A23). */
import type { LegacyTechnology } from '@/types'

export const technologyLabels: Readonly<Record<LegacyTechnology, string>> = {
  'cobol-zos': 'COBOL / IBM z/OS',
  'java8-spring': 'Java 8 / Spring',
  'oracle-forms': 'Oracle Forms / Oracle Database',
  'vb6-sqlserver': 'Visual Basic 6 / SQL Server',
  dotnet35: '.NET Framework 3.5',
  'php5-mysql': 'PHP 5 / MySQL',
}
