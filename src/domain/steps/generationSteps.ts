/** Pasos de la generación en orden (Req 9.2). Los pesos suman 100 y reparten la duración total. */
import type { GenerationStepId } from '@/types'
import type { StepDefinition } from './stepDefinition'

export const generationSteps: readonly StepDefinition<GenerationStepId>[] = [
  { id: 'analyze-requirements', weight: 8 },
  { id: 'define-architecture', weight: 10 },
  { id: 'design-data', weight: 10 },
  { id: 'generate-synthetic-data', weight: 10 },
  { id: 'create-screens', weight: 12 },
  { id: 'implement-logic', weight: 15 },
  { id: 'refine-ux', weight: 10 },
  { id: 'validate-functionality', weight: 10 },
  { id: 'generate-application', weight: 8 },
  { id: 'prepare-cloud-architecture', weight: 7 },
]