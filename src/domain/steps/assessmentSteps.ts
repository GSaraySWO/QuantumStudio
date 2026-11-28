/** Pasos de la evaluación en orden (Req 5.2). Los pesos suman 100 y reparten la duración total. */
import type { AssessmentStepId } from '@/types'
import type { StepDefinition } from './stepDefinition'

export const assessmentSteps: readonly StepDefinition<AssessmentStepId>[] = [
  { id: 'read-source-code', weight: 10 },
  { id: 'read-documentation', weight: 10 },
  { id: 'understand-architecture', weight: 15 },
  { id: 'evaluate-dependencies', weight: 15 },
  { id: 'evaluate-rules', weight: 15 },
  { id: 'identify-technical-debt', weight: 15 },
  { id: 'generate-recommendations', weight: 10 },
  { id: 'generate-report', weight: 10 },
]