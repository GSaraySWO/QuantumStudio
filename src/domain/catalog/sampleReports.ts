import type { LegacyTechnology } from '@/types'

const sampleReportPaths: Readonly<Record<LegacyTechnology, string>> = {
  'cobol-zos': 'qam/report/Cobol/pages/index.html',
  'java8-spring': 'qam/report/Java/pages/index.html',
  'oracle-forms': 'qam/report/Oracle/pages/index.html',
  'vb6-sqlserver': 'qam/report/Vb6/pages/index.html',
  dotnet35: 'qam/report/Net/pages/index.html',
  'php5-mysql': 'qam/report/Php/pages/index.html',
}

export function sampleReportUrl(technology: LegacyTechnology): string {
  return `${import.meta.env.BASE_URL}${sampleReportPaths[technology]}`
}
