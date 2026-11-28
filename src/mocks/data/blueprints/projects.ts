import type { Blueprint } from '@/domain/html/blueprint'
import { templateDescriptions } from '../templateDescriptions'

export const projectsBlueprint: Blueprint = {
  title: 'Gestión de Proyectos',
  description: templateDescriptions.projects,
  domainLabel: 'Oficina de proyectos',
  accent: '#4d7c0f',
  userTypes: ['Jefe de proyecto', 'Miembro del equipo', 'Patrocinador'],
  features: ['Tareas', 'Avance', 'Equipos'],
  views: [
    {
      id: 'tablero', label: 'Tablero', kind: 'dashboard', title: 'Tablero de proyectos',
      description: 'Estado de la cartera con datos sintéticos.',
      kpis: [
        { label: 'Proyectos activos', value: '12' },
        { label: 'Tareas abiertas', value: '86' },
        { label: 'Atrasadas', value: '7' },
        { label: 'Avance medio', value: '63 %' },
      ],
      collection: 'tareas', listKey: 'tarea',
    },
    {
      id: 'tareas', label: 'Tareas', kind: 'table', title: 'Tareas',
      description: 'Busque por tarea o responsable, filtre por estado y ordene por avance.',
      collection: 'tareas', searchable: true, sortable: true, filterKey: 'estado',
      columns: [
        { key: 'tarea', label: 'Tarea' }, { key: 'responsable', label: 'Responsable' },
        { key: 'estado', label: 'Estado' }, { key: 'avance', label: 'Avance (%)' },
      ],
    },
    {
      id: 'nueva', label: 'Nueva tarea', kind: 'form', title: 'Crear tarea',
      collection: 'tareas',
      fields: [
        { key: 'tarea', label: 'Tarea', type: 'text', required: true },
        { key: 'responsable', label: 'Responsable', type: 'text', required: true },
        { key: 'estado', label: 'Estado', type: 'select', required: true, options: ['Por hacer', 'En curso', 'En revisión', 'Terminada'] },
        { key: 'avance', label: 'Avance (%)', type: 'number' },
      ],
    },
    {
      id: 'equipos', label: 'Equipos', kind: 'cards', title: 'Equipos de proyecto', collection: 'equipos',
      cardTitleKey: 'nombre', cardTextKey: 'detalle', cardBadgeKey: 'carga',
    },
  ],
  dataset: {
    tareas: [
      { tarea: 'Diseñar el modelo de datos', responsable: 'Camilo Duarte', estado: 'Terminada', avance: 100 },
      { tarea: 'Implementar el módulo de pagos', responsable: 'Sofía Rivera', estado: 'En curso', avance: 55 },
      { tarea: 'Pruebas de integración', responsable: 'Martín Gálvez', estado: 'Por hacer', avance: 0 },
      { tarea: 'Revisión de seguridad', responsable: 'Antonia Silva', estado: 'En revisión', avance: 85 },
      { tarea: 'Documentar la API', responsable: 'Camilo Duarte', estado: 'En curso', avance: 40 },
      { tarea: 'Capacitar a usuarios clave', responsable: 'Sofía Rivera', estado: 'Por hacer', avance: 0 },
      { tarea: 'Preparar el piloto', responsable: 'Martín Gálvez', estado: 'En curso', avance: 70 },
    ],
    equipos: [
      { nombre: 'Equipo Plataforma', detalle: '5 personas, 3 proyectos', carga: 'Carga alta' },
      { nombre: 'Equipo Experiencia', detalle: '4 personas, 2 proyectos', carga: 'Carga media' },
      { nombre: 'Equipo Datos', detalle: '3 personas, 2 proyectos', carga: 'Carga baja' },
    ],
  },
}

