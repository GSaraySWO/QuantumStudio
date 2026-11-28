/** Tipos de arquitectura y costos (design 6.5 y 6.6). */
import type { MessageKey } from '@/i18n/keys'
import type { DisplayText, MessageDescriptor } from './i18n'
import type { ArchitectureTraits } from './newapp'


/**
 * Perfil de uso asumido para estimar costos. Se define aquí porque `ApplicationTemplate`
 * (design 6.4) lo necesita antes de la tarea 2.4.
 */
export interface UsageProfile {
  tier: 'small' | 'medium' | 'large'
  monthlyActiveUsers: number
  monthlyApiRequests: number
  storageGb: number
  dataTransferOutGb: number
  databaseStorageGb: number
  /** 0 cuando no se usa Bedrock. */
  monthlyAiRequests: number
}

/** Los nueve servicios AWS del catálogo (design 6.5, `ArchitectureServiceId`). */
export type AwsServiceId =
  | 'cloudfront'
  | 's3'
  | 'amplify'
  | 'api-gateway'
  | 'lambda'
  | 'dynamodb'
  | 'rds'
  | 'cognito'
  | 'bedrock'

/** Nombre usado en design 6.5. */
export type ArchitectureServiceId = AwsServiceId

/** "users" es un actor exclusivo del diagrama. */
export type ArchitectureNodeId = AwsServiceId | 'users'

export type ArchitectureLayerId = 'delivery-hosting' | 'identity' | 'api-compute' | 'data' | 'ai'

/** Determina el estilo de línea y la leyenda. */
export type ConnectionKind = 'content' | 'request' | 'auth' | 'data' | 'ai'

/** Catálogo estático de servicios (mocks/data/awsServiceCatalog.ts). */
export interface AwsServiceDescriptor {
  id: AwsServiceId
  /** Ej.: "Amazon CloudFront". Los nombres de servicios AWS no se traducen. */
  name: string
  /** Clave de la categoría (`architecture.services.<id>.category`). */
  categoryKey: MessageKey
  /** Clave de la descripción genérica. */
  descriptionKey: MessageKey
  iconKey: string
}

export interface ArchitectureService extends AwsServiceDescriptor {
  layer: ArchitectureLayerId
  /** Específica de la aplicación generada (Req 11.11). */
  responsibility: MessageDescriptor
}

export interface ArchitectureConnection {
  id: string
  /** 1..n, se muestra como insignia numerada. */
  order: number
  from: ArchitectureNodeId
  to: ArchitectureNodeId
  /** Clave de la etiqueta, ej.: `architecture.connectionLabels.api-gateway-lambda`. */
  labelKey: MessageKey
  kind: ConnectionKind
  bidirectional: boolean
}

/** Partes de la alternativa de texto del diagrama, sin texto resuelto (design 20.1). */
export interface ArchitectureTextDescription {
  intro: MessageDescriptor
  /** Nombres de servicios AWS, en orden. */
  services: string[]
  /** Una descripción por conexión, en orden. */
  connections: MessageDescriptor[]
}
export interface ArchitectureDefinition {
  id: string
  sourceKey: string
  applicationName: DisplayText
  traits: ArchitectureTraits
  layers: { id: ArchitectureLayerId; titleKey: MessageKey; order: number }[]
  services: ArchitectureService[]
  connections: ArchitectureConnection[]
  /** Por qué se incluyeron los servicios condicionales. */
  rationale: MessageDescriptor[]
  /** Alternativa accesible al diagrama (Req 11.14): partes que la presentación resuelve y une. */
  textDescription: ArchitectureTextDescription
  usageProfile: UsageProfile
  /** Req 11.16. */
  isSimulatedProposal: true
  generatorVersion: string
}

/**
 * Resultado de `layoutDiagram` (design 12: posiciones de nodos y trazados de aristas).
 * Supuesto: el design no define su forma exacta en 6.5 ni 6.6; esta es la mínima que cubre
 * esa descripción.
 */
export interface DiagramLayout {
  mode: 'desktop' | 'mobile'
  width: number
  height: number
  nodes: { id: ArchitectureNodeId; x: number; y: number; width: number; height: number }[]
  /** `labelX` y `labelY` fijan la insignia numerada y la etiqueta de la conexión (tarea 7.4). */
  edges: { connectionId: string; path: string; labelX: number; labelY: number }[]
}

export type AwsRegionId = 'sa-east-1' | 'us-east-1'

/** Nombre usado en tasks.md. */
export type RegionId = AwsRegionId

export interface RegionDescriptor {
  id: AwsRegionId
  /** Nombre y código técnicos de la región (design 12.3), por ejemplo "São Paulo (sa-east-1)". No se traducen. */
  displayName: string
  /** Nombre corto de la región para encabezados, por ejemplo "São Paulo". */
  shortName: string
  /** Sufijo traducible, por ejemplo la alternativa regional para Chile (A17). */
  suffixKey?: MessageKey
  /** Ninguna región se modela como Chile (Req 12.8). */
  isChileRegion: false
}

export interface CostRow {
  serviceId: AwsServiceId
  serviceName: string
  /** Base de cálculo, ej.: `≈ {quantity} {unit}`; el número se formatea al mostrarlo. */
  basis: MessageDescriptor
  /** Enteros en centavos, >= 0. */
  amountCents: Record<AwsRegionId, number>
  /** sa-east-1 menos us-east-1, en centavos. */
  differenceCents: number
}

export interface RegionCostEstimate {
  region: RegionDescriptor
  lines: { serviceId: AwsServiceId; amountCents: number }[]
  /** Suma exacta de `lines`, en centavos. */
  totalCents: number
}

export interface CostCalculationMetadata {
  pricingModelVersion: string
  calculatedAt: string
  currency: 'USD'
  isIllustrative: true
  roundingRule: 'per-line-half-up-to-cent'
  /** Se muestran al usuario. */
  assumptions: MessageDescriptor[]
}

export interface CostComparison {
  id: string
  architectureId: string
  currency: 'USD'
  usageProfile: UsageProfile
  rows: CostRow[]
  /** [sa-east-1, us-east-1]. */
  regions: [RegionCostEstimate, RegionCostEstimate]
  /** Diferencia absoluta de totales, en centavos. */
  totalDifferenceCents: number
  /** Relativa al total menor; 0 si ambos son 0. */
  totalDifferencePercent: number
  /** null cuando los totales son iguales (Req 12.5). */
  cheaperRegion: AwsRegionId | null
  metadata: CostCalculationMetadata
}
