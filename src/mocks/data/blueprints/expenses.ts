import type { Blueprint } from '@/domain/html/blueprint'
import { templateDescriptions } from '../templateDescriptions'

export const expensesBlueprint: Blueprint = {
  title: 'Gestión de Gastos',
  description: templateDescriptions.expenses,
  domainLabel: 'Finanzas corporativas',
  accent: '#b45309',
  userTypes: ['Colaborador', 'Aprobador', 'Contador'],
  features: ['Rendiciones', 'Aprobaciones', 'Centros de costo'],
  views: [
    {
      id: 'resumen', label: 'Resumen', kind: 'dashboard', title: 'Resumen de gastos',
      description: 'Gastos del mes con datos sintéticos.',
      kpis: [
        { label: 'Gasto del mes', value: '$ 38.420' },
        { label: 'Pendientes de aprobar', value: '14' },
        { label: 'Rechazados', value: '3' },
        { label: 'Reembolso medio', value: '$ 112' },
      ],
      collection: 'gastos', listKey: 'concepto',
    },
    {
      id: 'gastos', label: 'Gastos', kind: 'table', title: 'Gastos rendidos',
      description: 'Busque por concepto o persona, filtre por estado y ordene por monto.',
      collection: 'gastos', searchable: true, sortable: true, filterKey: 'estado',
      columns: [
        { key: 'concepto', label: 'Concepto' }, { key: 'persona', label: 'Persona' },
        { key: 'monto', label: 'Monto (USD)' }, { key: 'estado', label: 'Estado' },
      ],
    },
    {
      id: 'rendir', label: 'Rendir gasto', kind: 'form', title: 'Nueva rendición',
      collection: 'gastos',
      fields: [
        { key: 'concepto', label: 'Concepto', type: 'text', required: true },
        { key: 'persona', label: 'Persona', type: 'text', required: true },
        { key: 'monto', label: 'Monto (USD)', type: 'number', required: true },
        { key: 'estado', label: 'Estado', type: 'select', required: true, options: ['Pendiente', 'Aprobado', 'Rechazado'] },
      ],
    },
    {
      id: 'centros', label: 'Centros de costo', kind: 'cards', title: 'Centros de costo', collection: 'centros',
      cardTitleKey: 'nombre', cardTextKey: 'detalle', cardBadgeKey: 'presupuesto',
    },
  ],
  dataset: {
    gastos: [
      { concepto: 'Pasajes a Santiago', persona: 'Rocío Palma', monto: 420, estado: 'Aprobado' },
      { concepto: 'Almuerzo con cliente', persona: 'Hugo Escobar', monto: 68, estado: 'Pendiente' },
      { concepto: 'Hospedaje 2 noches', persona: 'Rocío Palma', monto: 310, estado: 'Aprobado' },
      { concepto: 'Taxi aeropuerto', persona: 'Jaime Orellana', monto: 35, estado: 'Rechazado' },
      { concepto: 'Material de oficina', persona: 'Olga Campos', monto: 92, estado: 'Pendiente' },
      { concepto: 'Inscripción a congreso', persona: 'Hugo Escobar', monto: 650, estado: 'Aprobado' },
      { concepto: 'Estacionamiento', persona: 'Jaime Orellana', monto: 18, estado: 'Pendiente' },
    ],
    centros: [
      { nombre: 'Comercial', detalle: 'Viajes y atención de clientes', presupuesto: '$ 12.000 al mes' },
      { nombre: 'Operaciones', detalle: 'Insumos y traslados', presupuesto: '$ 8.500 al mes' },
      { nombre: 'Administración', detalle: 'Oficina y capacitación', presupuesto: '$ 5.200 al mes' },
    ],
  },
}

