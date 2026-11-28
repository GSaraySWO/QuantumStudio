/**
 * Rasgos que determinan la arquitectura (design 11.1 y 11.2, Req 11.4 a 11.6).
 * Plantillas: tabla documentada en `mocks/data/templateArchitectureProfiles.ts`.
 * Personalizadas: dominio → almacén de datos y reglas de palabras clave sobre objetivos y funcionalidades.
 */
import { templateArchitectureProfiles } from '@/mocks/data/templateArchitectureProfiles'
import type { ApplicationSource, ArchitectureTraits, BusinessDomainId, CustomRequirements, DataModel, DisplayText, UsageProfile } from '@/types'

/** Dominios con datos clave-valor o de documento; el resto, incluido `other`, es relacional (design 11.2). */
const DOCUMENT_DOMAINS: ReadonlySet<BusinessDomainId> = new Set<BusinessDomainId>(['retail', 'telecom', 'education'])

// `\b` de JavaScript no reconoce letras acentuadas, por eso los límites se expresan con propiedades Unicode.
const START = String.raw`(?<![\p{L}\p{N}])`
const END = String.raw`(?![\p{L}\p{N}])`
const keywordRule = (words: string) => new RegExp(`${START}(?:${words})${END}`, 'iu')

/**
 * Palabras clave en los tres idiomas a la vez (decisión D24): los mismos requisitos producen la misma
 * arquitectura sea cual sea el idioma activo, y un requisito escrito en cualquiera de los idiomas se reconoce.
 */
const AUTH_KEYWORDS = keywordRule(
  [
    // es
    String.raw`login|inicio de sesi[oó]n|autenticaci[oó]n|roles?|permisos?|usuarios?`,
    // en
    String.raw`log ?in|sign ?in|authentication|permissions?|users?`,
    // pt-BR
    String.raw`autentica[cç][aã]o|pap[eé]is|permiss[aã]o|permiss[oõ]es|usu[aá]rios?`,
  ].join('|'),
)
const AI_KEYWORDS = keywordRule(
  [
    String.raw`ia|inteligencia artificial|predictiv[oa]s?|recomendaci[oó]n|recomendaciones|asistente|chatbot|resumen(?:es)?|clasificaci[oó]n|generativ[oa]`,
    String.raw`ai|artificial intelligence|predictive|recommendations?|assistant|summar(?:y|ies)|classification|generative`,
    String.raw`intelig[eê]ncia artificial|preditiv[oa]s?|recomenda[cç][aã]o|recomenda[cç][oõ]es|resumos?|classifica[cç][aã]o|generativ[oa]s?`,
  ].join('|'),
)
const FILE_KEYWORDS = keywordRule(
  [
    String.raw`archivos?|ficheros?|documentos?|adjuntos?|adjuntar|pdf|im[aá]genes?|fotos?`,
    String.raw`files?|documents?|attachments?|attach|images?|photos?`,
    String.raw`arquivos?|anexos?|anexar|imagens?|imagem`,
  ].join('|'),
)
function textsOf(requirements: CustomRequirements): string[] {
  return [...requirements.features, ...requirements.objectives]
}

const matchesAny = (texts: readonly string[], rule: RegExp): boolean => texts.some((text) => rule.test(text))

export function deriveCustomTraits(requirements: CustomRequirements): ArchitectureTraits {
  const texts = textsOf(requirements)
  const dataModel: DataModel = DOCUMENT_DOMAINS.has(requirements.domain) ? 'document' : 'relational'
  return {
    dataModel,
    requiresAuth: requirements.userTypes.length >= 2 || matchesAny(texts, AUTH_KEYWORDS),
    usesAi: matchesAny(texts, AI_KEYWORDS),
  }
}

function templateProfile(source: Extract<ApplicationSource, { kind: 'template' }>) {
  const profile = templateArchitectureProfiles[source.templateId]
  if (!profile) throw new RangeError(`Plantilla desconocida: ${String(source.templateId)}`)
  return profile
}

export function deriveTraits(source: ApplicationSource): ArchitectureTraits {
  if (source.kind === 'template') return { ...templateProfile(source).traits }
  return deriveCustomTraits(source.requirements)
}

/** Nombre de la aplicación: referencia traducible para una plantilla o el texto escrito por la persona usuaria. */
export function applicationNameOf(source: ApplicationSource): DisplayText {
  if (source.kind === 'template') {
    templateProfile(source)
    return { key: `newapp.templates.${source.templateId}.name` }
  }
  return source.requirements.name
}

/** Indica si Lambda guarda y lee archivos en S3 (design 11.1, regla 8). */
export function usesFiles(source: ApplicationSource): boolean {
  if (source.kind === 'template') return templateProfile(source).usesFiles
  return matchesAny(textsOf(source.requirements), FILE_KEYWORDS)
}

const TIER_PROFILES: Readonly<Record<UsageProfile['tier'], Omit<UsageProfile, 'tier' | 'monthlyAiRequests'>>> = {
  small: { monthlyActiveUsers: 100, monthlyApiRequests: 300_000, storageGb: 20, dataTransferOutGb: 40, databaseStorageGb: 20 },
  medium: { monthlyActiveUsers: 500, monthlyApiRequests: 1_500_000, storageGb: 60, dataTransferOutGb: 150, databaseStorageGb: 80 },
  large: { monthlyActiveUsers: 2_000, monthlyApiRequests: 5_000_000, storageGb: 200, dataTransferOutGb: 400, databaseStorageGb: 200 },
}
const AI_REQUESTS_BY_TIER: Readonly<Record<UsageProfile['tier'], number>> = { small: 5_000, medium: 20_000, large: 60_000 }

/** Perfil de uso: el de la plantilla, o uno derivado del tamaño de los requisitos (design 11.1, paso 5). */
export function deriveUsageProfile(source: ApplicationSource, traits: ArchitectureTraits): UsageProfile {
  if (source.kind === 'template') return { ...templateProfile(source).usageProfile }
  const size = source.requirements.features.length + source.requirements.userTypes.length
  const tier: UsageProfile['tier'] = size <= 5 ? 'small' : size <= 10 ? 'medium' : 'large'
  return { tier, ...TIER_PROFILES[tier], monthlyAiRequests: traits.usesAi ? AI_REQUESTS_BY_TIER[tier] : 0 }
}
