/**
 * Diccionario es (scenarios). Los títulos son nombres de producto (A24, pendiente): se guardan como claves
 * con el mismo valor en los tres idiomas hasta que se decida si se traducen.
 */
export const scenarios = {
  selector: {
    title: 'Quantum Studio',
    subtitle: 'Modernice sistemas heredados. Construya la próxima generación de aplicaciones.',
    eyebrow: 'Herramientas para aplicaciones',
  },
  modernization: {
    title: 'Quantum App Modernization',
    navLabel: 'Modernización',
    description: 'Seleccione un sistema heredado y consulte un informe de referencia para su tecnología.',
    action: 'Iniciar modernización',
    badges: { assessment: 'Evaluación', aws: 'AWS' },
  },
  'new-app': {
    title: 'Quantum Solution Development',
    navLabel: 'Desarrollo',
    description: 'Parta de una plantilla o de sus propios requisitos y obtenga una aplicación, una arquitectura AWS y una comparación de costos.',
    action: 'Iniciar desarrollo',
    badges: { ai: 'Con IA' },
  },
} as const
