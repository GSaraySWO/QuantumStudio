import type {
  ArchitectureConnection,
  ArchitectureDefinition,
  ArchitectureLayerId,
  ArchitectureNodeId,
  ArchitectureService,
  ArchitectureTraits,
  AwsRegionId,
  AwsServiceDescriptor,
  AwsServiceId,
  ConnectionKind,
  CostCalculationMetadata,
  CostComparison,
  CostRow,
  DiagramLayout,
  RegionCostEstimate,
  RegionDescriptor,
  RegionId,
  UsageProfile,
} from '@/types'
import type { DisplayText, MessageDescriptor } from '@/types'
import type { MessageKey } from '@/i18n/keys'

describe('Tipos de arquitectura (design 6.5)', () => {
  it('AwsServiceId contiene exactamente los nueve servicios', () => {
    expectTypeOf<AwsServiceId>().toEqualTypeOf<
      | 'cloudfront'
      | 's3'
      | 'amplify'
      | 'api-gateway'
      | 'lambda'
      | 'dynamodb'
      | 'rds'
      | 'cognito'
      | 'bedrock'
    >()
    expectTypeOf<string>().not.toExtend<AwsServiceId>()
    // @ts-expect-error "users" no es un servicio AWS
    const invalid: AwsServiceId = 'users'
    void invalid
  })

  it('ArchitectureNodeId añade solo "users"', () => {
    expectTypeOf<ArchitectureNodeId>().toEqualTypeOf<AwsServiceId | 'users'>()
  })

  it('capas y tipos de conexión son uniones literales', () => {
    expectTypeOf<ArchitectureLayerId>().toEqualTypeOf<
      'delivery-hosting' | 'identity' | 'api-compute' | 'data' | 'ai'
    >()
    expectTypeOf<ConnectionKind>().toEqualTypeOf<'content' | 'request' | 'auth' | 'data' | 'ai'>()
  })

  it('ArchitectureService extiende el descriptor del catálogo', () => {
    expectTypeOf<ArchitectureService>().toExtend<AwsServiceDescriptor>()
    expectTypeOf<ArchitectureService['layer']>().toEqualTypeOf<ArchitectureLayerId>()
    expectTypeOf<ArchitectureService['responsibility']>().toEqualTypeOf<MessageDescriptor>()
    expectTypeOf<AwsServiceDescriptor['id']>().toEqualTypeOf<AwsServiceId>()
  })

  it('ArchitectureConnection usa nodos y tipos literales', () => {
    expectTypeOf<ArchitectureConnection['from']>().toEqualTypeOf<ArchitectureNodeId>()
    expectTypeOf<ArchitectureConnection['to']>().toEqualTypeOf<ArchitectureNodeId>()
    expectTypeOf<ArchitectureConnection['kind']>().toEqualTypeOf<ConnectionKind>()
    expectTypeOf<ArchitectureConnection['order']>().toEqualTypeOf<number>()
    expectTypeOf<ArchitectureConnection['bidirectional']>().toEqualTypeOf<boolean>()
  })

  it('ArchitectureDefinition es siempre una propuesta simulada', () => {
    expectTypeOf<ArchitectureDefinition['isSimulatedProposal']>().toEqualTypeOf<true>()
    expectTypeOf<ArchitectureDefinition['traits']>().toEqualTypeOf<ArchitectureTraits>()
    expectTypeOf<ArchitectureDefinition['usageProfile']>().toEqualTypeOf<UsageProfile>()
    expectTypeOf<ArchitectureDefinition['services']>().toEqualTypeOf<ArchitectureService[]>()
    expectTypeOf<ArchitectureDefinition['connections']>().toEqualTypeOf<ArchitectureConnection[]>()
    expectTypeOf<ArchitectureDefinition['rationale']>().toEqualTypeOf<MessageDescriptor[]>()
    expectTypeOf<ArchitectureDefinition['applicationName']>().toEqualTypeOf<DisplayText>()
    expectTypeOf<ArchitectureConnection['labelKey']>().toEqualTypeOf<MessageKey>()
  })

  it('DiagramLayout referencia nodos y conexiones', () => {
    expectTypeOf<DiagramLayout['mode']>().toEqualTypeOf<'desktop' | 'mobile'>()
    expectTypeOf<DiagramLayout['nodes'][number]['id']>().toEqualTypeOf<ArchitectureNodeId>()
  })
})

describe('Tipos de costos (design 6.6)', () => {
  it('RegionId admite exactamente sa-east-1 y us-east-1', () => {
    expectTypeOf<AwsRegionId>().toEqualTypeOf<'sa-east-1' | 'us-east-1'>()
    expectTypeOf<RegionId>().toEqualTypeOf<AwsRegionId>()
    // @ts-expect-error no existe región en Chile
    const invalid: RegionId = 'sa-chile-1'
    void invalid
  })

  it('RegionDescriptor nunca se modela como Chile', () => {
    expectTypeOf<RegionDescriptor['id']>().toEqualTypeOf<AwsRegionId>()
    expectTypeOf<RegionDescriptor['isChileRegion']>().toEqualTypeOf<false>()
  })

  it('UsageProfile conserva la definición de design 6.6', () => {
    expectTypeOf<UsageProfile>().toEqualTypeOf<{
      tier: 'small' | 'medium' | 'large'
      monthlyActiveUsers: number
      monthlyApiRequests: number
      storageGb: number
      dataTransferOutGb: number
      databaseStorageGb: number
      monthlyAiRequests: number
    }>()
  })

  it('los montos monetarios son centavos numéricos', () => {
    expectTypeOf<CostRow['amountCents']>().toEqualTypeOf<Record<AwsRegionId, number>>()
    expectTypeOf<CostRow['differenceCents']>().toEqualTypeOf<number>()
    expectTypeOf<CostRow['serviceId']>().toEqualTypeOf<AwsServiceId>()
    expectTypeOf<RegionCostEstimate['totalCents']>().toEqualTypeOf<number>()
    expectTypeOf<RegionCostEstimate['lines'][number]>().toEqualTypeOf<{
      serviceId: AwsServiceId
      amountCents: number
    }>()
    expectTypeOf<CostComparison['totalDifferenceCents']>().toEqualTypeOf<number>()
    expectTypeOf<CostRow>().not.toHaveProperty('amountUsd')
  })

  it('CostCalculationMetadata fija moneda, carácter ilustrativo y redondeo', () => {
    expectTypeOf<CostCalculationMetadata['currency']>().toEqualTypeOf<'USD'>()
    expectTypeOf<CostCalculationMetadata['isIllustrative']>().toEqualTypeOf<true>()
    expectTypeOf<CostCalculationMetadata['roundingRule']>().toEqualTypeOf<'per-line-half-up-to-cent'>()
    expectTypeOf<CostCalculationMetadata['assumptions']>().toEqualTypeOf<MessageDescriptor[]>()
  })

  it('CostComparison: dos regiones en orden y cheaperRegion admite null', () => {
    expectTypeOf<CostComparison['regions']>().toEqualTypeOf<[RegionCostEstimate, RegionCostEstimate]>()
    expectTypeOf<CostComparison['cheaperRegion']>().toEqualTypeOf<AwsRegionId | null>()
    expectTypeOf<null>().toExtend<CostComparison['cheaperRegion']>()
    expectTypeOf<CostComparison['currency']>().toEqualTypeOf<'USD'>()
    expectTypeOf<CostComparison['usageProfile']>().toEqualTypeOf<UsageProfile>()
    expectTypeOf<CostComparison['rows']>().toEqualTypeOf<CostRow[]>()
    expectTypeOf<CostComparison['metadata']>().toEqualTypeOf<CostCalculationMetadata>()
  })
})

