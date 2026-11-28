/** Definición de un paso de simulación: id y peso relativo (la suma de pesos de un flujo es 100). */
export interface StepDefinition<TStepId extends string> {
  readonly id: TStepId
  readonly weight: number
}