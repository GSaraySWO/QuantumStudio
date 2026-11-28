import type { Blueprint } from '@/domain/html/blueprint'
import { templateDescriptions } from '../templateDescriptions'

export const employeesBlueprint: Blueprint = {
  title: 'Gestión de Empleados',
  description: templateDescriptions.employees,
  domainLabel: 'Recursos humanos',
  accent: '#7c3aed',
  userTypes: ['Analista de RR. HH.', 'Jefatura', 'Empleado'],
  features: ['Directorio', 'Ausencias', 'Áreas'],
  views: [
    {
      id: 'inicio', label: 'Inicio', kind: 'dashboard', title: 'Indicadores de personal',
      description: 'Resumen de la dotación con datos sintéticos.',
      kpis: [
        { label: 'Empleados activos', value: '312' },
        { label: 'Ausencias pendientes', value: '9' },
        { label: 'Antigüedad media', value: '4,6 años' },
        { label: 'Rotación anual', value: '8 %' },
      ],
      collection: 'empleados', listKey: 'nombre',
    },
    {
      id: 'directorio', label: 'Directorio', kind: 'table', title: 'Directorio de empleados',
      description: 'Busque por nombre o cargo, filtre por área y ordene por antigüedad.',
      collection: 'empleados', searchable: true, sortable: true, filterKey: 'area',
      columns: [
        { key: 'nombre', label: 'Nombre' }, { key: 'cargo', label: 'Cargo' },
        { key: 'area', label: 'Área' }, { key: 'antiguedad', label: 'Antigüedad (años)' },
      ],
    },
    {
      id: 'alta', label: 'Alta de empleado', kind: 'form', title: 'Registrar empleado',
      collection: 'empleados',
      fields: [
        { key: 'nombre', label: 'Nombre completo', type: 'text', required: true },
        { key: 'cargo', label: 'Cargo', type: 'text', required: true },
        { key: 'area', label: 'Área', type: 'select', required: true, options: ['Finanzas', 'Operaciones', 'Tecnología', 'Comercial'] },
        { key: 'antiguedad', label: 'Antigüedad (años)', type: 'number' },
      ],
    },
    {
      id: 'areas', label: 'Áreas', kind: 'cards', title: 'Áreas de la organización', collection: 'areas',
      cardTitleKey: 'nombre', cardTextKey: 'detalle', cardBadgeKey: 'personas',
    },
  ],
  dataset: {
    empleados: [
      { nombre: 'Lucía Fernández', cargo: 'Contadora senior', area: 'Finanzas', antiguedad: 6 },
      { nombre: 'Andrés Molina', cargo: 'Jefe de operaciones', area: 'Operaciones', antiguedad: 9 },
      { nombre: 'Marta Contreras', cargo: 'Desarrolladora', area: 'Tecnología', antiguedad: 3 },
      { nombre: 'Felipe Navarro', cargo: 'Ejecutivo de cuentas', area: 'Comercial', antiguedad: 2 },
      { nombre: 'Carolina Reyes', cargo: 'Analista de datos', area: 'Tecnología', antiguedad: 4 },
      { nombre: 'Ignacio Salas', cargo: 'Tesorero', area: 'Finanzas', antiguedad: 11 },
      { nombre: 'Renata Vidal', cargo: 'Supervisora de planta', area: 'Operaciones', antiguedad: 7 },
    ],
    areas: [
      { nombre: 'Finanzas', detalle: 'Contabilidad, tesorería y control', personas: '38 personas' },
      { nombre: 'Operaciones', detalle: 'Planta, logística y calidad', personas: '141 personas' },
      { nombre: 'Tecnología', detalle: 'Desarrollo y soporte', personas: '57 personas' },
      { nombre: 'Comercial', detalle: 'Ventas y atención de cuentas', personas: '76 personas' },
    ],
  },
}

