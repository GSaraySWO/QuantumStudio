import type { LegacyApplication, ReportMetadata } from '@/types'

/** Contrato del cuerpo del informe. Un componente real que lo implemente reemplaza al marcador sin tocar otros archivos (Req 6.6). */
export interface ReportContentProps {
  application: LegacyApplication
  metadata: ReportMetadata
}
