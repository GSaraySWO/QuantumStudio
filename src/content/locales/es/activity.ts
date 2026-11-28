/**
 * Diccionario es (activity): mensajes de actividad por paso y posición (Req 5.5, 5.6, 9.5, 9.6).
 * `{name}` es el nombre de la aplicación o de la fuente; se inserta como texto plano.
 */
export const activity = {
  assessment: {
    'read-source-code': {
      m1: 'Leyendo el código fuente de {name}…',
      m2: 'Recorriendo módulos y programas de {name} para el análisis de código…',
      m3: 'Indexando el código fuente de {name}…',
    },
    'read-documentation': {
      m1: 'Leyendo la documentación técnica de {name}…',
      m2: 'Revisando manuales y diagramas existentes de {name}…',
      m3: 'Extrayendo reglas descritas en la documentación de {name}…',
    },
    'understand-architecture': {
      m1: 'Comprendiendo la arquitectura de {name}…',
      m2: 'Identificando capas, componentes e integraciones de {name}…',
      m3: 'Mapeando el flujo de datos de la arquitectura de {name}…',
    },
    'evaluate-dependencies': {
      m1: 'Evaluando las dependencias tecnológicas de {name}…',
      m2: 'Detectando librerías y versiones obsoletas en {name}…',
      m3: 'Analizando dependencias externas y compatibilidad de {name}…',
    },
    'evaluate-rules': {
      m1: 'Evaluando las reglas de modernización aplicables a {name}…',
      m2: 'Comparando {name} con las reglas de modernización…',
      m3: 'Priorizando las reglas de modernización para {name}…',
    },
    'identify-technical-debt': {
      m1: 'Identificando la deuda técnica de {name}…',
      m2: 'Estimando el esfuerzo de la deuda técnica de {name}…',
      m3: 'Clasificando los hallazgos de deuda técnica de {name}…',
    },
    'generate-recommendations': {
      m1: 'Generando recomendaciones de modernización para {name}…',
      m2: 'Ordenando las recomendaciones de modernización de {name}…',
      m3: 'Redactando la ruta de modernización de {name}…',
    },
    'generate-report': {
      m1: 'Generando el informe de evaluación de {name}…',
      m2: 'Consolidando los resultados en el informe de {name}…',
      m3: 'Dando formato al informe de evaluación de {name}…',
    },
  },
  generation: {
    'analyze-requirements': {
      m1: 'Analizando los requisitos de negocio de {name}…',
      m2: 'Interpretando objetivos y funciones de {name}…',
      m3: 'Priorizando los requisitos de negocio de {name}…',
    },
    'define-architecture': {
      m1: 'Definiendo la arquitectura de {name}…',
      m2: 'Seleccionando los componentes de la arquitectura de {name}…',
      m3: 'Validando la estructura de la arquitectura de {name}…',
    },
    'design-data': {
      m1: 'Diseñando las estructuras de datos de {name}…',
      m2: 'Definiendo entidades y relaciones de datos de {name}…',
      m3: 'Normalizando el modelo de datos de {name}…',
    },
    'generate-synthetic-data': {
      m1: 'Generando datos sintéticos para {name}…',
      m2: 'Creando registros de ejemplo con datos sintéticos de {name}…',
      m3: 'Verificando la coherencia de los datos sintéticos de {name}…',
    },
    'create-screens': {
      m1: 'Creando las pantallas de {name}…',
      m2: 'Componiendo vistas y navegación de las pantallas de {name}…',
      m3: 'Ajustando la disposición de las pantallas de {name}…',
    },
    'implement-logic': {
      m1: 'Implementando la lógica de negocio de {name}…',
      m2: 'Conectando formularios y reglas de la lógica de {name}…',
      m3: 'Programando búsquedas y filtros de la lógica de {name}…',
    },
    'refine-ux': {
      m1: 'Refinando la UI/UX de {name}…',
      m2: 'Ajustando espaciados y accesibilidad de la interfaz de {name}…',
      m3: 'Revisando la experiencia en móvil y escritorio de {name}…',
    },
    'validate-functionality': {
      m1: 'Validando la funcionalidad de {name}…',
      m2: 'Ejecutando comprobaciones de la funcionalidad de {name}…',
      m3: 'Confirmando los flujos principales de {name}…',
    },
    'generate-application': {
      m1: 'Generando la aplicación final de {name}…',
      m2: 'Empaquetando la aplicación final de {name} en un solo archivo…',
      m3: 'Verificando el archivo de la aplicación final de {name}…',
    },
    'prepare-cloud-architecture': {
      m1: 'Preparando la arquitectura en la nube propuesta para {name}…',
      m2: 'Relacionando los servicios AWS de la arquitectura en la nube de {name}…',
      m3: 'Estimando costos de la arquitectura en la nube de {name}…',
    },
  },
} as const
