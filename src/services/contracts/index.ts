// Contratos de servicio (design 7.2). Solo interfaces y tipos: sin React ni implementaciones mock.
export type { JobCallbacks, RequestOptions, StepEvent } from './common'
export type { LegacyCatalogApi, AssessmentApi, ModernizationService } from './modernization'
export type {
  TemplateCatalogApi,
  GenerationJobApi,
  HtmlGenerationApi,
  ArchitectureGenerationApi,
  ApplicationGenerationService,
} from './applicationGeneration'
export type { ReportService } from './report'
export type { CostEstimationService } from './cost'
export type { FailureRule, MockServiceConfig, Services } from './services'