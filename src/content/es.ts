import type {
  AssessmentStatus,
  AssessmentStepId,
  AwsRegionId,
  BusinessCriticality,
  BusinessDomainId,
  Complexity,
  GenerationStepId,
  LegacyTechnology,
  ScenarioId,
  ServiceErrorCode,
  SimulationStatus,
  StepStatus,
} from '@/types'
import { modernizationCopy } from './modernization'
import { newAppCopy } from './newapp'
import { workflowCopy } from './workflow'

/** Etiquetas de los ocho pasos de la evaluación (Req 5.2). */
export const assessmentStepLabels: Record<AssessmentStepId, string> = {
  'read-source-code': 'Lectura del código fuente',
  'read-documentation': 'Lectura de la documentación técnica',
  'understand-architecture': 'Comprensión de la arquitectura de la aplicación',
  'evaluate-dependencies': 'Evaluación de las dependencias tecnológicas',
  'evaluate-rules': 'Evaluación de las reglas de modernización',
  'identify-technical-debt': 'Identificación de la deuda técnica',
  'generate-recommendations': 'Generación de recomendaciones de modernización',
  'generate-report': 'Generación del informe de evaluación',
}

/** Etiquetas de los diez pasos de la generación (Req 9.2). */
export const generationStepLabels: Record<GenerationStepId, string> = {
  'analyze-requirements': 'Análisis de los requisitos de negocio',
  'define-architecture': 'Definición de la arquitectura de la aplicación',
  'design-data': 'Diseño de estructuras de datos y relaciones',
  'generate-synthetic-data': 'Generación de datos sintéticos',
  'create-screens': 'Creación de las pantallas de la aplicación',
  'implement-logic': 'Implementación de la lógica de negocio',
  'refine-ux': 'Refinamiento de UI/UX',
  'validate-functionality': 'Validación de la funcionalidad de la aplicación',
  'generate-application': 'Generación de la aplicación final',
  'prepare-cloud-architecture': 'Preparación de la arquitectura en la nube propuesta',
}

/** Estado de un paso (design 13: texto además de icono). */
export const stepStatusLabels: Record<StepStatus, string> = {
  pending: 'Pendiente',
  'in-progress': 'En curso',
  completed: 'Completado',
  failed: 'Error',
}

export const simulationStatusLabels: Record<SimulationStatus, string> = {
  idle: 'Sin iniciar',
  running: 'En ejecución',
  completed: 'Completada',
  failed: 'Con error',
}

/** Estado de la evaluación en el informe (Req 6.2, supuesto A8). */
export const assessmentStatusLabels: Record<AssessmentStatus, string> = {
  completed: 'Completado',
}

export const complexityLabels: Record<Complexity, string> = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
  'very-high': 'Muy alta',
}

export const criticalityLabels: Record<BusinessCriticality, string> = {
  low: 'Baja',
  medium: 'Media',
  high: 'Alta',
  'mission-critical': 'Misión crítica',
}

/** Pilas de Req 4.1; se conservan los nombres de producto. */
export const technologyLabels: Record<LegacyTechnology, string> = {
  'cobol-zos': 'COBOL / IBM z/OS',
  'java8-spring': 'Java 8 / Spring',
  'oracle-forms': 'Oracle Forms / Oracle Database',
  'vb6-sqlserver': 'Visual Basic 6 / SQL Server',
  dotnet35: '.NET Framework 3.5',
  'php5-mysql': 'PHP 5 / MySQL',
}

/** Opciones de dominio de negocio (design D12). */
export const businessDomainLabels: Record<BusinessDomainId, string> = {
  finance: 'Finanzas',
  insurance: 'Seguros',
  health: 'Salud',
  retail: 'Retail y comercio',
  logistics: 'Logística',
  manufacturing: 'Manufactura',
  education: 'Educación',
  'human-resources': 'Recursos humanos',
  'professional-services': 'Servicios profesionales',
  'public-sector': 'Sector público',
  telecom: 'Telecomunicaciones',
  other: 'Otro',
}

/** Etiquetas exactas de regiones (design 12.3, D2). `sa-east-1` no es una región de Chile. */
export const regionLabels: Record<AwsRegionId, string> = {
  'sa-east-1': 'São Paulo (sa-east-1) — alternativa regional para Chile',
  'us-east-1': 'US East N. Virginia (us-east-1)',
}

/** Textos obligatorios (design 12.3; Req 12.9 y 12.10). */
export const notices = {
  noChileRegion:
    'AWS no tiene una región en Chile. São Paulo (sa-east-1) se muestra como alternativa regional para Chile.',
  illustrative:
    'Todos los precios son estimaciones simuladas e ilustrativas en USD y no corresponden a precios oficiales de AWS.',
} as const

/** Mensajes de error legibles por código (design 6.1, Req 17.2). */
export const errorMessages: Record<ServiceErrorCode, string> = {
  SIMULATED_FAILURE: 'La simulación falló en este paso. Puede reintentar desde el paso fallido.',
  NETWORK: 'No se pudo completar la solicitud simulada por un problema de conexión.',
  TIMEOUT: 'La operación tardó más de lo esperado. Intente nuevamente.',
  NOT_FOUND: 'No se encontró el recurso solicitado.',
  VALIDATION: 'Los datos ingresados no son válidos. Revise los campos e intente nuevamente.',
  ABORTED: 'La operación fue cancelada.',
  UNKNOWN: 'Ocurrió un error inesperado. Intente nuevamente.',
}

/** Nombres accesibles y textos para lectores de pantalla. */
export const a11yLabels = {
  searchApplications: 'Buscar aplicaciones',
  workflowProgress: 'Progreso del flujo',
  openMenu: 'Abrir menú',
  retry: 'Reintentar',
  back: 'Volver',
  progressBar: 'Progreso de la simulación',
  stepList: 'Pasos de la simulación',
} as const


/** Todo el texto visible de la interfaz (español). */
export const es = {
  appName: 'Quantum Studio',
  skipToContent: 'Saltar al contenido principal',
  nav: {
    home: 'Inicio',
    homeLong: 'Inicio (seleccionar escenario)',
    openMenu: 'Abrir menú',
    menuTitle: 'Menú de navegación',
    menuDescription: 'Navegación principal de Quantum Studio',
    mainLabel: 'Navegación principal',
  },
  footer: {
    disclaimer: 'Demostración con datos simulados',
  },
  /** Los títulos de escenario son nombres de producto y conservan su idioma original. */
  scenarios: {
    modernization: {
      title: 'Quantum App Modernization',
      navLabel: 'Modernización',
      description: 'Evalúe un sistema heredado y obtenga un informe simulado con recomendaciones de modernización.',
      action: 'Iniciar modernización',
      badges: [
        { label: 'Evaluación', variant: 'info' },
        { label: 'AWS', variant: 'cyan' },
      ],
    },
    'new-app': {
      title: 'Quantum Solution Development',
      navLabel: 'Desarrollo',
      description: 'Parta de una plantilla o de sus propios requisitos y obtenga una aplicación, una arquitectura AWS y una comparación de costos.',
      action: 'Iniciar desarrollo',
      badges: [{ label: 'Con IA', variant: 'ai' }],
    },
  } satisfies Record<
    ScenarioId,
    {
      title: string
      navLabel: string
      description: string
      action: string
      badges: readonly { label: string; variant: 'ai' | 'cyan' | 'info' }[]
    }
  >,
  selector: {
    title: 'Quantum Studio',
    subtitle: 'Modernice sistemas heredados. Construya la próxima generación de aplicaciones.',
    eyebrow: 'Demostración asistida por IA',
  },
  routeTitles: {
    home: 'Seleccionar escenario',
    modernizationApplications: 'Modernización: aplicaciones',
    modernizationAssessment: 'Modernización: evaluación',
    modernizationReport: 'Modernización: informe',
    newAppSource: 'Desarrollo: origen',
    newAppGeneration: 'Desarrollo: generación',
    newAppResult: 'Desarrollo: resultado',
    notFound: 'Página no encontrada',
    error: 'Error inesperado',
  },
  notFound: {
    title: 'Página no encontrada',
    description: 'La dirección solicitada no existe en Quantum Studio.',
    action: 'Volver al inicio',
  },
  error: {
    title: 'Algo salió mal',
    description: 'Ocurrió un error inesperado. Puede volver al inicio e intentarlo de nuevo.',
    action: 'Volver al inicio',
  },
  assessmentSteps: assessmentStepLabels,
  generationSteps: generationStepLabels,
  stepStatus: stepStatusLabels,
  simulationStatus: simulationStatusLabels,
  assessmentStatus: assessmentStatusLabels,
  complexity: complexityLabels,
  criticality: criticalityLabels,
  technology: technologyLabels,
  businessDomain: businessDomainLabels,
  region: {
    saoPaulo: regionLabels['sa-east-1'],
    virginia: regionLabels['us-east-1'],
  },
  regions: regionLabels,
  notice: notices,
  errors: errorMessages,
  a11y: a11yLabels,
  /** Textos de los componentes compartidos del sistema de diseño (fase 4). */
  ui: {
    closeLabel: 'Cerrar',
    requiredMarker: 'obligatorio',
    charCounter: (current: number, max: number) => `${current} de ${max} caracteres`,
    charCounterOver: (over: number) => `Excede el límite por ${over} caracteres`,
    selectPlaceholder: 'Seleccione una opción',
    disclaimerLabel: 'Aviso',
    confirm: 'Confirmar',
    cancel: 'Cancelar',
    emptyTitle: 'Sin resultados',
    errorTitle: 'No se pudo completar la operación',
    successTitle: 'Operación completada',
    loadingTitle: 'Cargando…',
    stepOf: (current: number, total: number) => `Paso ${current} de ${total}`,
    backToStart: 'Inicio',
    dismissNotice: 'Cerrar aviso',
    simulation: {
      percentValue: (percent: number) => `${percent} %`,
      activityLabel: 'Actividad actual',
      errorTitle: 'La simulación se detuvo',
      failedStep: (label: string) => `Paso con error: ${label}`,
      completedTitle: 'Simulación completada',
      continue: 'Continuar',
    },
  },
  /** Mensajes de validación del formulario de requisitos (Req 8.11, 8.17). Los límites vienen de las reglas. */
  validation: {
    required: 'Este campo es obligatorio.',
    tooShort: (min: number) => `Escriba al menos ${min} caracteres.`,
    tooLong: (max: number) => `Escriba como máximo ${max} caracteres.`,
    duplicate: 'Este elemento ya está en la lista.',
    tooFewItems: (min: number) => `Agregue al menos ${min} elemento(s).`,
    tooManyItems: (max: number) => `Agregue como máximo ${max} elementos.`,
  },
  /** Textos de la aplicación generada (Req 10.18) y de su runtime. Se incrustan como datos en el documento. */
  generatedApp: {
    banner: 'Aplicación simulada generada para demostración con datos sintéticos',
    noScript: 'Esta aplicación simulada necesita JavaScript para mostrar sus vistas.',
    navLabel: 'Vistas de la aplicación',
    search: 'Buscar',
    searchPlaceholder: 'Buscar en los registros',
    filterAll: 'Todos',
    sortBy: 'Ordenar por',
    results: '{n} resultado(s)',
    noResults: 'No hay registros que coincidan con la búsqueda.',
    save: 'Guardar registro',
    required: 'Este campo es obligatorio.',
    saved: 'Registro agregado a los datos de ejemplo.',
    select: 'Seleccione una opción',
    recent: 'Registros recientes',
    domain: 'Dominio',
    customPanel: 'Panel',
    customRecords: 'Registros',
    customNewRecord: 'Nuevo registro',
    customUsers: 'Usuarios y roles',
    status: 'Estado',
    owner: 'Responsable',
    code: 'Código',
    statuses: ['Activo', 'En revisión', 'Pendiente', 'Completado'],
    customRecordsDescription: 'Registros de ejemplo de {name}. Busque, filtre y ordene.',
    customNewRecordDescription: 'Agregue un registro de ejemplo; se suma a la tabla de registros.',
    customUsersDescription: 'Perfiles que usan {name} y las funciones que tienen disponibles.',
    customPanelDescription: 'Resumen de {name} ({domain}) con datos sintéticos.',
    customUserText: 'Usa: {features}',
  },
  /** Arquitectura AWS propuesta (Req 11, design 11). Los nombres de servicios AWS conservan su idioma original. */
  architecture: {
    title: 'Arquitectura AWS propuesta',
    description: 'Servicios de AWS y relaciones que sostendrían la aplicación generada.',
    disclaimer: 'Propuesta generada por una simulación. No es un diseño validado.',
    usersName: 'Usuarios',
    usersLabel: 'Usuarios',
    layers: {
      'delivery-hosting': 'Entrega y alojamiento',
      identity: 'Identidad',
      'api-compute': 'API y cómputo',
      data: 'Datos',
      ai: 'Inteligencia artificial',
    },
    connectionLabels: {
      'users-cloudfront': 'Solicitudes HTTPS',
      'cloudfront-amplify': 'Entrega la interfaz web',
      'cloudfront-s3': 'Entrega archivos estáticos',
      'cloudfront-api-gateway': 'Reenvía llamadas /api',
      'api-gateway-cognito': 'Valida identidad y roles',
      'api-gateway-lambda': 'Invoca la lógica de negocio',
      'lambda-data': 'Lee y escribe datos',
      'lambda-s3': 'Guarda y lee archivos',
      'lambda-bedrock': 'Solicita inferencia de IA',
    },
    connectionKinds: {
      content: { name: 'Entrega de contenido', style: 'línea continua' },
      request: { name: 'Solicitud', style: 'línea de trazos' },
      auth: { name: 'Autenticación', style: 'línea de puntos' },
      data: { name: 'Datos', style: 'línea de trazo y punto' },
      ai: { name: 'Inferencia de IA', style: 'línea doble' },
    },
    rationale: {
      relational: 'Se usa Amazon RDS porque los datos de {name} son relacionales y transaccionales.',
      document: 'Se usa Amazon DynamoDB porque los datos de {name} son de tipo clave-valor o documento.',
      auth: 'Se incluye Amazon Cognito porque {name} requiere inicio de sesión o acceso por roles.',
      noAuth: 'No se incluye Amazon Cognito porque {name} no requiere inicio de sesión ni roles.',
      ai: 'Se incluye Amazon Bedrock porque {name} incluye funciones asistidas por IA.',
      noAi: 'No se incluye Amazon Bedrock porque {name} no incluye funciones de IA.',
      files: 'Lambda guarda y lee archivos en Amazon S3 porque {name} gestiona documentos.',
    },
    /** Descripción textual del diagrama (Req 11.14). */
    textIntro: 'Diagrama de la arquitectura AWS propuesta para {name}.',
    textServices: 'Servicios: {services}.',
    textConnections: 'Relaciones: {connections}.',
    diagramTitle: 'Diagrama de arquitectura de {name}',
    diagramLegendTitle: 'Leyenda de conexiones',
    legendNumbers: 'Cada número identifica el orden de una conexión.',
    servicesTitle: 'Servicios seleccionados',
    serviceLayer: 'Capa',
    serviceResponsibility: 'Responsabilidad',
    connectionsTitle: 'Relaciones entre componentes',
    connectionsLabel: 'Relaciones entre componentes',
    connectionItem: (order: number, from: string, to: string, label: string) => `${order}. ${from} → ${to}: ${label}`,
    bidirectionalNote: '(bidireccional)',
    rationaleTitle: 'Por qué se eligieron estos servicios',
    loading: 'Generando la arquitectura propuesta…',
    errorTitle: 'No se pudo generar la arquitectura',
    empty: 'Aún no hay una arquitectura para mostrar.',
  },
  /** Comparación de costos regionales (Req 12, design 12). Todos los importes son ilustrativos. */
  cost: {
    title: 'Comparación de costos por región',
    description: 'Estimación mensual ilustrativa del costo de los servicios propuestos en dos regiones de AWS.',
    loading: 'Calculando la estimación de costos…',
    errorTitle: 'No se pudo calcular la estimación de costos',
    empty: 'Aún no hay una estimación de costos para mostrar.',
    noticeLabel: 'Avisos sobre regiones y precios',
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
    basisApprox: (quantity: string, unit: string) => `≈ ${quantity} ${unit}`,
    summaryTitle: 'Resumen de costos mensuales',
    totalLabel: 'Total mensual estimado',
    cheaperBadge: 'Más económica',
    equalCost: 'Costo estimado igual en ambas regiones',
    differenceLabel: 'Diferencia entre totales',
    differenceValue: (amount: string, percent: string) => `${amount} (${percent})`,
    tableCaption: 'Costo mensual estimado por servicio y región, en USD',
    columns: { service: 'Servicio', saoPaulo: 'São Paulo (USD)', virginia: 'N. Virginia (USD)', difference: 'Diferencia (USD)' },
    regionRowLabel: 'Región',
    differenceRowLabel: 'Diferencia',
    cardsLabel: 'Costo mensual estimado por servicio',
    assumptionsTitle: 'Supuestos de la estimación',
    assumptions: [
      'Los importes se calculan en centavos enteros y se redondean una vez por servicio (mitad hacia arriba).',
      'El total de cada región es la suma de los importes mostrados por servicio.',
      'La diferencia se expresa en dólares y como porcentaje respecto del total menor.',
    ],
  },
  /** Informe de evaluación (Req 6). */
  report: {
    engineLabel: 'Motor de evaluación simulado',
  },
  workflow: workflowCopy,
  modernization: modernizationCopy,
  newApp: newAppCopy,
  loading: 'Cargando…',
  titleSuffix: ' · Quantum Studio',
} as const




