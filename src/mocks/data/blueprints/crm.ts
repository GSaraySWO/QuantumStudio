import type { Blueprint } from '@/domain/html/blueprint'
import { templateDescriptions } from '../templateDescriptions'

export const crmBlueprint: Blueprint = {
  title: 'CRM Comercial',
  description: templateDescriptions.crm,
  domainLabel: 'Ventas y relación con clientes',
  accent: '#1d4ed8',
  userTypes: ['Ejecutivo comercial', 'Gerente de ventas', 'Administrador'],
  features: ['Clientes', 'Oportunidades', 'Seguimiento'],
  views: [
    {
      id: 'resumen', label: 'Resumen', kind: 'dashboard', title: 'Resumen comercial',
      description: 'Indicadores del embudo de ventas con datos sintéticos.',
      kpis: [
        { label: 'Clientes activos', value: '128' },
        { label: 'Oportunidades abiertas', value: '34' },
        { label: 'Tasa de cierre', value: '27 %' },
        { label: 'Valor del embudo', value: '$ 1.250.000' },
      ],
      collection: 'oportunidades', listKey: 'cliente',
    },
    {
      id: 'clientes', label: 'Clientes', kind: 'table', title: 'Clientes y oportunidades',
      description: 'Busque por cliente, filtre por etapa y ordene por valor.',
      collection: 'oportunidades', searchable: true, sortable: true, filterKey: 'etapa',
      columns: [
        { key: 'cliente', label: 'Cliente' }, { key: 'contacto', label: 'Contacto' },
        { key: 'etapa', label: 'Etapa' }, { key: 'valor', label: 'Valor (USD)' },
      ],
    },
    {
      id: 'nueva', label: 'Nueva oportunidad', kind: 'form', title: 'Registrar oportunidad',
      collection: 'oportunidades',
      fields: [
        { key: 'cliente', label: 'Cliente', type: 'text', required: true },
        { key: 'contacto', label: 'Contacto', type: 'text', required: true },
        { key: 'etapa', label: 'Etapa', type: 'select', required: true, options: ['Prospecto', 'Propuesta', 'Negociación', 'Ganada'] },
        { key: 'valor', label: 'Valor (USD)', type: 'number', required: true },
      ],
    },
    {
      id: 'equipo', label: 'Equipo', kind: 'cards', title: 'Equipo comercial', collection: 'equipo',
      cardTitleKey: 'nombre', cardTextKey: 'detalle', cardBadgeKey: 'rol',
    },
  ],
  dataset: {
    oportunidades: [
      { cliente: 'Andina Logística', contacto: 'Camila Rojas', etapa: 'Negociación', valor: 84000 },
      { cliente: 'Grupo Pacífico', contacto: 'Mateo Fuentes', etapa: 'Propuesta', valor: 52000 },
      { cliente: 'Textiles del Sur', contacto: 'Valentina Díaz', etapa: 'Prospecto', valor: 18000 },
      { cliente: 'Clínica Horizonte', contacto: 'Benjamín Soto', etapa: 'Ganada', valor: 126000 },
      { cliente: 'Agro Valle', contacto: 'Isidora Vera', etapa: 'Propuesta', valor: 39500 },
      { cliente: 'Constructora Cumbre', contacto: 'Tomás Araya', etapa: 'Negociación', valor: 97000 },
      { cliente: 'Retail Norte', contacto: 'Josefa Pinto', etapa: 'Prospecto', valor: 22500 },
    ],
    equipo: [
      { nombre: 'Daniela Mora', detalle: '12 oportunidades activas', rol: 'Ejecutivo comercial' },
      { nombre: 'Sebastián León', detalle: '9 oportunidades activas', rol: 'Ejecutivo comercial' },
      { nombre: 'Paula Ibáñez', detalle: 'Responsable de la meta trimestral', rol: 'Gerente de ventas' },
    ],
  },
}

