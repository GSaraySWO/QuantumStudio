/** Mensajes de actividad por paso; `{name}` es el nombre de la aplicación o de la fuente. */
const activityFor = (topic: string) => ({
  m1: `Etapa de ${topic}: {name}…` as const,
  m2: `Proceso para {name}: ${topic}…` as const,
  m3: `Paso para {name}: ${topic}…` as const,
})

export const activity = {
  assessment: {
    'read-source-code': activityFor('código fuente'),
    'read-documentation': activityFor('documentación técnica'),
    'understand-architecture': activityFor('arquitectura de la aplicación'),
    'evaluate-dependencies': activityFor('dependencias tecnológicas'),
    'evaluate-rules': activityFor('criterios de modernización'),
    'identify-technical-debt': activityFor('deuda técnica'),
    'generate-recommendations': activityFor('recomendaciones de modernización'),
    'generate-report': activityFor('informe de referencia'),
  },
  generation: {
    'analyze-requirements': activityFor('requisitos de negocio'),
    'define-architecture': activityFor('arquitectura de la aplicación'),
    'design-data': activityFor('estructuras de datos'),
    'generate-synthetic-data': activityFor('datos incluidos'),
    'create-screens': activityFor('pantallas de la aplicación'),
    'implement-logic': activityFor('funciones de la aplicación'),
    'refine-ux': activityFor('experiencia de usuario'),
    'validate-functionality': activityFor('funcionalidad de la aplicación'),
    'generate-application': activityFor('archivo de la aplicación'),
    'prepare-cloud-architecture': activityFor('arquitectura propuesta en la nube'),
  },
} as const
