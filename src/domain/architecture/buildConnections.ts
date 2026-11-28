/** Conexiones dirigidas, etiquetadas y numeradas (design 11.1 paso 3, Req 11.7, 11.9, 11.12). */
import type { MessageKey } from '@/i18n/keys'
import type {
  ArchitectureConnection,
  ArchitectureNodeId,
  ArchitectureService,
  AwsServiceId,
  ConnectionKind,
  DisplayText,
  MessageDescriptor,
} from '@/types'

type ConnectionLabelId =
  | 'users-cloudfront'
  | 'cloudfront-amplify'
  | 'cloudfront-s3'
  | 'cloudfront-api-gateway'
  | 'api-gateway-cognito'
  | 'api-gateway-lambda'
  | 'lambda-data'
  | 'lambda-s3'
  | 'lambda-bedrock'

interface Rule {
  from: ArchitectureNodeId
  to: ArchitectureNodeId | 'database'
  kind: ConnectionKind
  labelId: ConnectionLabelId
}

/** Tabla de reglas del design 11.1, en orden. */
const RULES: readonly Rule[] = [
  { from: 'users', to: 'cloudfront', kind: 'content', labelId: 'users-cloudfront' },
  { from: 'cloudfront', to: 'amplify', kind: 'content', labelId: 'cloudfront-amplify' },
  { from: 'cloudfront', to: 's3', kind: 'content', labelId: 'cloudfront-s3' },
  { from: 'cloudfront', to: 'api-gateway', kind: 'request', labelId: 'cloudfront-api-gateway' },
  { from: 'api-gateway', to: 'cognito', kind: 'auth', labelId: 'api-gateway-cognito' },
  { from: 'api-gateway', to: 'lambda', kind: 'request', labelId: 'api-gateway-lambda' },
  { from: 'lambda', to: 'database', kind: 'data', labelId: 'lambda-data' },
  { from: 'lambda', to: 's3', kind: 'data', labelId: 'lambda-s3' },
  { from: 'lambda', to: 'bedrock', kind: 'ai', labelId: 'lambda-bedrock' },
]

/** Clave de la etiqueta de una conexión. */
export const connectionLabelKey = (id: ConnectionLabelId): MessageKey => `architecture.connectionLabels.${id}`

/** Clave del actor "Usuarios" del diagrama. */
export const USERS_NAME_KEY: MessageKey = 'architecture.usersName'

export interface ConnectionOptions {
  /** Lambda guarda y lee archivos en S3 (regla 8). */
  usesFiles: boolean
}

export function buildConnections(
  services: readonly Pick<ArchitectureService, 'id'>[],
  { usesFiles }: ConnectionOptions,
): ArchitectureConnection[] {
  const present = new Set<AwsServiceId>(services.map((service) => service.id))
  const database: AwsServiceId = present.has('rds') ? 'rds' : 'dynamodb'
  const connections: ArchitectureConnection[] = []
  for (const rule of RULES) {
    const to = rule.to === 'database' ? database : rule.to
    if (rule.from !== 'users' && !present.has(rule.from as AwsServiceId)) continue
    if (to !== 'users' && !present.has(to)) continue
    if (rule.labelId === 'lambda-s3' && !usesFiles) continue
    const order = connections.length + 1
    connections.push({
      id: `conn-${order}-${rule.from}-${to}`,
      order,
      from: rule.from,
      to,
      labelKey: connectionLabelKey(rule.labelId),
      kind: rule.kind,
      bidirectional: false,
    })
  }
  return connections
}

/** Nombre visible de un nodo del diagrama: el nombre AWS o una referencia al actor "Usuarios". */
export function nodeName(services: readonly Pick<ArchitectureService, 'id' | 'name'>[], id: ArchitectureNodeId): DisplayText {
  return id === 'users' ? { key: USERS_NAME_KEY } : (services.find((service) => service.id === id)?.name ?? id)
}

/** Descriptor de una conexión: "1. Usuarios → Amazon CloudFront: Solicitudes HTTPS" (Req 11.12). */
export function describeConnection(
  services: readonly Pick<ArchitectureService, 'id' | 'name'>[],
  connection: ArchitectureConnection,
): MessageDescriptor {
  return {
    key: connection.bidirectional ? 'architecture.connectionItemBidirectional' : 'architecture.connectionItem',
    params: {
      order: connection.order,
      from: nodeName(services, connection.from),
      to: nodeName(services, connection.to),
      label: { key: connection.labelKey },
    },
  }
}
