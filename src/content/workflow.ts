/** Textos compartidos por los flujos: redirecciones, salida de una simulación y simulación en curso (design 3.2, 3.3, 5.3). */
export const workflowCopy = {
  steps: {
    modernization: ['Aplicación', 'Evaluación', 'Informe'],
    newApp: ['Origen', 'Generación', 'Resultado'],
  },
  redirect: {
    noApplication: 'Volvió al inicio del flujo porque no hay una aplicación seleccionada.',
    noAssessment: 'Volvió al inicio del flujo porque aún no hay una evaluación completada.',
    noSource: 'Volvió al inicio del flujo porque no hay un origen de aplicación elegido.',
    noGeneration: 'Volvió al inicio del flujo porque aún no hay una aplicación generada.',
  },
  leave: {
    title: '¿Cancelar la simulación en curso?',
    description: 'Si sale ahora, la simulación se cancelará y se perderá su progreso.',
    confirm: 'Cancelar simulación',
    stay: 'Seguir aquí',
  },
  restart: 'Reiniciar',
  simulation: {
    stepAnnouncement: (position: number, total: number, label: string) => `Paso ${position} de ${total}: ${label}`,
    currentStep: (position: number, total: number, label: string) => `Paso ${position} de ${total}: ${label}`,
    completedAnnouncement: 'Simulación completada.',
    failedAnnouncement: (message: string) => `La simulación falló. ${message}`,
    waiting: 'Preparando la simulación…',
    liveRegion: 'Estado de la simulación',
  },
} as const
