/** Diccionario es (errors): errores de servicio, validación, límite de errores y página no encontrada (design 19.2). */
export const errors = {
  generic: 'Ocurrió un error inesperado. Intente nuevamente.',
  service: {
    SIMULATED_FAILURE: 'La simulación falló en este paso. Puede reintentar desde el paso fallido.',
    NETWORK: 'No se pudo completar la solicitud simulada por un problema de conexión.',
    TIMEOUT: 'La operación tardó más de lo esperado. Intente nuevamente.',
    NOT_FOUND: 'No se encontró el recurso solicitado.',
    VALIDATION: 'Los datos ingresados no son válidos. Revise los campos e intente nuevamente.',
    ABORTED: 'La operación fue cancelada.',
    UNKNOWN: 'Ocurrió un error inesperado. Intente nuevamente.',
  },
  validation: {
    required: 'Este campo es obligatorio.',
    tooShort: 'Escriba al menos {min} caracteres.',
    tooLong: 'Escriba como máximo {max} caracteres.',
    duplicate: 'Este elemento ya está en la lista.',
    tooFewItems: 'Agregue al menos {min} elemento(s).',
    tooManyItems: 'Agregue como máximo {max} elementos.',
  },
  notFound: {
    title: 'Página no encontrada',
    description: 'La dirección solicitada no existe en Quantum Studio.',
    action: 'Volver al inicio',
  },
  boundary: {
    title: 'Algo salió mal',
    description: 'Ocurrió un error inesperado. Puede volver al inicio e intentarlo de nuevo.',
    action: 'Volver al inicio',
  },
} as const
