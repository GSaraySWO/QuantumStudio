/** Genera la arquitectura propuesta de una fuente (design 11.1, Req 11.1, 11.7, 11.14, 11.16). Determinista. */
import { sourceKey } from '@/domain/source/sourceKey'
import type {
  ApplicationSource,
  ArchitectureDefinition,
  ArchitectureService,
  ArchitectureTextDescription,
  ArchitectureTraits,
  DisplayText,
  MessageDescriptor,
} from '@/types'
import { buildConnections, describeConnection } from './buildConnections'
import { applicationNameOf, deriveTraits, deriveUsageProfile, usesFiles } from './deriveTraits'
import { LAYER_ORDER, layerTitleKey, selectServices } from './selectServices'

export const ARCHITECTURE_GENERATOR_VERSION = '1.0.0'

/** Por qué se incluyeron (o no) los servicios condicionales (design 6.5, `rationale`). Solo descriptores. */
function buildRationale(traits: ArchitectureTraits, name: DisplayText, files: boolean): MessageDescriptor[] {
  const params = { name }
  const lines: MessageDescriptor[] = [
    { key: traits.dataModel === 'relational' ? 'architecture.rationale.relational' : 'architecture.rationale.document', params },
    { key: traits.requiresAuth ? 'architecture.rationale.auth' : 'architecture.rationale.noAuth', params },
    { key: traits.usesAi ? 'architecture.rationale.ai' : 'architecture.rationale.noAi', params },
  ]
  if (files) lines.push({ key: 'architecture.rationale.files', params })
  return lines
}

/** Partes de la alternativa de texto del diagrama: servicios y relaciones en orden (Req 11.14). */
function buildTextDescription(
  name: DisplayText,
  services: readonly ArchitectureService[],
  definition: Pick<ArchitectureDefinition, 'connections'>,
): ArchitectureTextDescription {
  return {
    intro: { key: 'architecture.textIntro', params: { name } },
    services: services.map((service) => service.name),
    connections: definition.connections.map((connection) => describeConnection(services, connection)),
  }
}

export function generateArchitecture(source: ApplicationSource): ArchitectureDefinition {
  const traits = deriveTraits(source)
  const name = applicationNameOf(source)
  const files = usesFiles(source)
  const services = selectServices(traits, name)
  const connections = buildConnections(services, { usesFiles: files })
  const key = sourceKey(source)
  const layers = LAYER_ORDER.filter((layer) => services.some((s) => s.layer === layer)).map((layer, index) => ({
    id: layer,
    titleKey: layerTitleKey(layer),
    order: index + 1,
  }))
  return {
    id: `architecture:${key}`,
    sourceKey: key,
    applicationName: name,
    traits,
    layers,
    services,
    connections,
    rationale: buildRationale(traits, name, files),
    textDescription: buildTextDescription(name, services, { connections }),
    usageProfile: deriveUsageProfile(source, traits),
    isSimulatedProposal: true,
    generatorVersion: ARCHITECTURE_GENERATOR_VERSION,
  }
}
