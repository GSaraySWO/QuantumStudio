/**
 * Diccionario es (cost): comparación de costos por región (Req 12, design 12.3). Todos los importes son ilustrativos.
 * Los nombres y códigos de región y la moneda `USD` no son textos del diccionario.
 * A17 (pendiente): la redacción de `regionalAlternative` y de `notice.*` es provisional.
 */
export const cost = {
  title: 'Comparación de costos por región',
  description: 'Estimación mensual ilustrativa del costo de los servicios propuestos en dos regiones de AWS.',
  loading: 'Calculando la estimación de costos…',
  errorTitle: 'No se pudo calcular la estimación de costos',
  empty: 'Aún no hay una estimación de costos para mostrar.',
  noticeLabel: 'Avisos sobre regiones y precios',
  regionalAlternative: 'alternativa regional para Chile',
  regionWithSuffix: '{name} — {suffix}',
  notice: {
    noChileRegion: 'AWS no tiene una región en Chile. {region} se muestra como alternativa regional para Chile.',
    illustrative: 'Todos los precios son estimaciones simuladas e ilustrativas en USD y no corresponden a precios oficiales de AWS.',
  },
  usageProfileTitle: 'Perfil de uso supuesto',
  usageProfileDescription: 'Las estimaciones varían según los servicios seleccionados y este perfil de uso.',
  tiers: { small: 'Pequeño', medium: 'Mediano', large: 'Grande' },
  usageLabels: {
    tier: 'Tamaño',
    monthlyActiveUsers: 'Usuarios activos por mes',
    monthlyApiRequests: 'Solicitudes de API por mes',
    storageGb: 'Almacenamiento (GB)',
    dataTransferOutGb: 'Transferencia de salida por mes (GB)',
    databaseStorageGb: 'Almacenamiento de base de datos (GB)',
    monthlyAiRequests: 'Solicitudes de IA por mes',
  },
  driverUnits: {
    monthlyActiveUsers: 'usuarios activos/mes',
    monthlyApiRequests: 'solicitudes/mes',
    storageGb: 'GB almacenados',
    dataTransferOutGb: 'GB de transferencia/mes',
    databaseStorageGb: 'GB de base de datos',
    monthlyAiRequests: 'solicitudes de IA/mes',
  },
  basisFixed: 'Cargo fijo mensual',
  basisApprox: '≈ {quantity:number} {unit}',
  summaryTitle: 'Resumen de costos mensuales',
  totalLabel: 'Total mensual estimado',
  cheaperBadge: 'Más económica',
  equalCost: 'Costo estimado igual en ambas regiones',
  differenceLabel: 'Diferencia entre totales',
  differenceValue: '{amount} ({percent})',
  tableCaption: 'Costo mensual estimado por servicio y región, en USD',
  columns: {
    service: 'Servicio',
    regionUsd: '{region} (USD)',
    difference: 'Diferencia (USD)',
  },
  regionRowLabel: 'Región',
  differenceRowLabel: 'Diferencia',
  cardsLabel: 'Costo mensual estimado por servicio',
  assumptionsTitle: 'Supuestos de la estimación',
  assumptions: {
    rounding: 'Los importes se calculan en centavos enteros y se redondean una vez por servicio (mitad hacia arriba).',
    total: 'El total de cada región es la suma de los importes mostrados por servicio.',
    difference: 'La diferencia se expresa en dólares y como porcentaje respecto del total menor.',
  },
} as const
