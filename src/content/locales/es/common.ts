/** Diccionario es (common): acciones, estados y textos de componentes compartidos (design 19.2). */
export const common = {
  actions: {
    retry: 'Reintentar',
    back: 'Volver',
    close: 'Cerrar',
    confirm: 'Confirmar',
    cancel: 'Cancelar',
    continue: 'Continuar',
    restart: 'Reiniciar',
    backToStart: 'Volver al inicio',
    dismissNotice: 'Cerrar aviso',
  },
  brand: { studio: 'Quantum Studio' },
  loading: 'Cargando…',
  states: {
    emptyTitle: 'Sin resultados',
    errorTitle: 'No se pudo completar la operación',
    successTitle: 'Operación completada',
    loadingTitle: 'Cargando…',
  },
  form: {
    requiredMarker: 'obligatorio',
    selectPlaceholder: 'Seleccione una opción',
    charCounter: { one: '{current} de {count} carácter', other: '{current} de {count} caracteres' },
    charCounterOver: { one: 'Excede el límite por {count} carácter', other: 'Excede el límite por {count} caracteres' },
  },
  disclaimerLabel: 'Aviso',
} as const
