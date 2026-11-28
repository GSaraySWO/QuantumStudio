/** Catálogo estático de los nueve servicios AWS permitidos (Req 11.2, design 6.5). Sin dependencias de React. */
import type { MessageKey } from '@/i18n/keys'
import type { AwsServiceDescriptor, AwsServiceId } from '@/types'

/** Descriptor del catálogo más la clave de la responsabilidad contextual (`{name}` es el nombre de la aplicación). */
export interface AwsCatalogEntry extends AwsServiceDescriptor {
  responsibilityKey: MessageKey
}

/** Los nombres de servicios AWS conservan su idioma original; categoría, descripción y responsabilidad son claves. */
export const awsServiceCatalog: Readonly<Record<AwsServiceId, AwsCatalogEntry>> = {
  cloudfront: {
    id: 'cloudfront',
    name: 'Amazon CloudFront',
    categoryKey: 'architecture.services.cloudfront.category',
    descriptionKey: 'architecture.services.cloudfront.description',
    iconKey: 'globe',
    responsibilityKey: 'architecture.services.cloudfront.responsibility',
  },
  s3: {
    id: 's3',
    name: 'Amazon S3',
    categoryKey: 'architecture.services.s3.category',
    descriptionKey: 'architecture.services.s3.description',
    iconKey: 'storage',
    responsibilityKey: 'architecture.services.s3.responsibility',
  },
  amplify: {
    id: 'amplify',
    name: 'AWS Amplify',
    categoryKey: 'architecture.services.amplify.category',
    descriptionKey: 'architecture.services.amplify.description',
    iconKey: 'application',
    responsibilityKey: 'architecture.services.amplify.responsibility',
  },
  'api-gateway': {
    id: 'api-gateway',
    name: 'Amazon API Gateway',
    categoryKey: 'architecture.services.api-gateway.category',
    descriptionKey: 'architecture.services.api-gateway.description',
    iconKey: 'network',
    responsibilityKey: 'architecture.services.api-gateway.responsibility',
  },
  lambda: {
    id: 'lambda',
    name: 'AWS Lambda',
    categoryKey: 'architecture.services.lambda.category',
    descriptionKey: 'architecture.services.lambda.description',
    iconKey: 'performance',
    responsibilityKey: 'architecture.services.lambda.responsibility',
  },
  dynamodb: {
    id: 'dynamodb',
    name: 'Amazon DynamoDB',
    categoryKey: 'architecture.services.dynamodb.category',
    descriptionKey: 'architecture.services.dynamodb.description',
    iconKey: 'database',
    responsibilityKey: 'architecture.services.dynamodb.responsibility',
  },
  rds: {
    id: 'rds',
    name: 'Amazon RDS',
    categoryKey: 'architecture.services.rds.category',
    descriptionKey: 'architecture.services.rds.description',
    iconKey: 'server',
    responsibilityKey: 'architecture.services.rds.responsibility',
  },
  cognito: {
    id: 'cognito',
    name: 'Amazon Cognito',
    categoryKey: 'architecture.services.cognito.category',
    descriptionKey: 'architecture.services.cognito.description',
    iconKey: 'security',
    responsibilityKey: 'architecture.services.cognito.responsibility',
  },
  bedrock: {
    id: 'bedrock',
    name: 'Amazon Bedrock',
    categoryKey: 'architecture.services.bedrock.category',
    descriptionKey: 'architecture.services.bedrock.description',
    iconKey: 'ai',
    responsibilityKey: 'architecture.services.bedrock.responsibility',
  },
}

/** Orden estable del catálogo. */
export const awsServiceIds = Object.keys(awsServiceCatalog) as AwsServiceId[]
