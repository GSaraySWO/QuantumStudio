/** Selección de servicios a partir de los rasgos (design 11.1 paso 2, Req 11.2 a 11.6, 11.11). */
import type { MessageKey } from '@/i18n/keys'
import { awsServiceCatalog } from '@/mocks/data/awsServiceCatalog'
import type { ArchitectureLayerId, ArchitectureService, ArchitectureTraits, AwsServiceId, DisplayText } from '@/types'

/** Capa de cada servicio. */
export const SERVICE_LAYERS: Readonly<Record<AwsServiceId, ArchitectureLayerId>> = {
  cloudfront: 'delivery-hosting',
  amplify: 'delivery-hosting',
  s3: 'delivery-hosting',
  cognito: 'identity',
  'api-gateway': 'api-compute',
  lambda: 'api-compute',
  rds: 'data',
  dynamodb: 'data',
  bedrock: 'ai',
}

/** Orden fijo de las capas (columnas del diagrama). */
export const LAYER_ORDER: readonly ArchitectureLayerId[] = ['delivery-hosting', 'identity', 'api-compute', 'data', 'ai']


/** Identificadores de servicios seleccionados, ordenados por capa. Siempre incluye entrega, cómputo y datos. */
export function selectServiceIds(traits: ArchitectureTraits): AwsServiceId[] {
  const ids: AwsServiceId[] = ['cloudfront', 'amplify', 's3', 'api-gateway', 'lambda']
  ids.push(traits.dataModel === 'relational' ? 'rds' : 'dynamodb')
  if (traits.requiresAuth) ids.push('cognito')
  if (traits.usesAi) ids.push('bedrock')
  return ids.sort((a, b) => LAYER_ORDER.indexOf(SERVICE_LAYERS[a]) - LAYER_ORDER.indexOf(SERVICE_LAYERS[b]))
}

/** Servicios con su capa y su responsabilidad como descriptor (`{name}` es el nombre de la aplicación). */
export function selectServices(traits: ArchitectureTraits, applicationName: DisplayText): ArchitectureService[] {
  return selectServiceIds(traits).map((id) => {
    const { responsibilityKey, ...descriptor } = awsServiceCatalog[id]
    return { ...descriptor, layer: SERVICE_LAYERS[id], responsibility: { key: responsibilityKey, params: { name: applicationName } } }
  })
}

/** Clave del título de una capa. */
export const layerTitleKey = (layer: ArchitectureLayerId): MessageKey => `architecture.layers.${layer}`
