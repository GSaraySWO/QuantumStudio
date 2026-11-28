import type { ScenarioId, ServiceError, ServiceErrorCode, StepProgress, StepStatus } from '@/types'

describe('Tipos compartidos (design 6.1)', () => {
  it('StepStatus es una unión literal de cuatro estados', () => {
    expectTypeOf<StepStatus>().toEqualTypeOf<'pending' | 'in-progress' | 'completed' | 'failed'>()
    expectTypeOf<string>().not.toExtend<StepStatus>()
  })

  it('ServiceErrorCode es una unión literal de siete códigos', () => {
    expectTypeOf<ServiceErrorCode>().toEqualTypeOf<
      'SIMULATED_FAILURE' | 'NETWORK' | 'TIMEOUT' | 'NOT_FOUND' | 'VALIDATION' | 'ABORTED' | 'UNKNOWN'
    >()
  })

  it('ScenarioId es una unión literal de dos escenarios', () => {
    expectTypeOf<ScenarioId>().toEqualTypeOf<'modernization' | 'new-app'>()
  })

  it('ServiceError tiene la forma de design 6.1 y 20.1: código y parámetros, sin texto resuelto', () => {
    expectTypeOf<ServiceError>().toEqualTypeOf<{
      code: ServiceErrorCode
      params?: Readonly<Record<string, string | number>>
      retryable: boolean
      stepId?: string
    }>()
    // @ts-expect-error ServiceError ya no tiene un mensaje resuelto (Req 25.5)
    const withMessage: ServiceError = { code: 'ABORTED', retryable: false, message: 'x' }
    expect(withMessage).toBeDefined()
    const error: ServiceError = { code: 'ABORTED', retryable: false }
    expect(error.stepId).toBeUndefined()
  })

  it('StepProgress conserva el tipo literal del id del paso', () => {
    type Demo = StepProgress<'a' | 'b'>
    expectTypeOf<Demo['id']>().toEqualTypeOf<'a' | 'b'>()
    expectTypeOf<Demo['index']>().toBeNumber()
    expectTypeOf<Demo['status']>().toEqualTypeOf<StepStatus>()
    // @ts-expect-error el id debe pertenecer a la unión literal
    const invalid: Demo = { id: 'c', index: 0, status: 'pending' }
    expect(invalid.index).toBe(0)
  })
})
