/** Diccionario es (shell): encabezado, navegación, pie, indicador de pasos y títulos de ruta (design 19.2). */
export const shell = {
  skipToContent: 'Saltar al contenido principal',
  nav: {
    home: 'Inicio',
    homeLong: 'Inicio (seleccionar escenario)',
    openMenu: 'Abrir menú',
    menuTitle: 'Menú de navegación',
    menuDescription: 'Navegación principal de Quantum Studio',
    mainLabel: 'Navegación principal',
    backToStart: 'Inicio',
  },
  footer: { disclaimer: 'Demostración con datos simulados' },
  stepOf: 'Paso {current} de {total}',
  workflowProgress: 'Progreso del flujo',
  steps: {
    modernization: { application: 'Aplicación', assessment: 'Evaluación', report: 'Informe' },
    newApp: { source: 'Origen', generation: 'Generación', result: 'Resultado' },
  },
  preferences: {
    title: 'Preferencias',
    language: 'Idioma',
    theme: 'Tema',
    themeOptions: { light: 'Claro', dark: 'Oscuro', system: 'Sistema' },
    resolvedTheme: { light: 'claro', dark: 'oscuro' },
  },
  documentTitle: '{title} · {brand}',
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
} as const
