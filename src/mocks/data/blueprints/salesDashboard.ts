import type { Blueprint } from '@/domain/html/blueprint'
import { templateDescriptions } from '../templateDescriptions'

export const salesDashboardBlueprint: Blueprint = {
  title: 'Tablero de Ventas',
  description: templateDescriptions['sales-dashboard'],
  domainLabel: 'Análisis comercial',
  accent: '#0e7490',
  userTypes: ['Director comercial', 'Analista', 'Vendedor'],
  features: ['Indicadores', 'Ventas por región', 'Ranking'],
  views: [
    {
      id: 'indicadores', label: 'Indicadores', kind: 'dashboard', title: 'Indicadores de ventas',
      description: 'Resultados del trimestre con datos sintéticos.',
      kpis: [
        { label: 'Ventas del trimestre', value: '$ 2,4 M' },
        { label: 'Crecimiento interanual', value: '+12 %' },
        { label: 'Ticket medio', value: '$ 860' },
        { label: 'Meta cumplida', value: '94 %' },
      ],
      collection: 'ventas', listKey: 'producto',
    },
    {
      id: 'ventas', label: 'Ventas', kind: 'table', title: 'Ventas por región y producto',
      description: 'Busque por producto, filtre por región y ordene por ventas.',
      collection: 'ventas', searchable: true, sortable: true, filterKey: 'region',
      columns: [
        { key: 'producto', label: 'Producto' }, { key: 'region', label: 'Región' },
        { key: 'ventas', label: 'Ventas (USD)' }, { key: 'variacion', label: 'Variación' },
      ],
    },
    {
      id: 'meta', label: 'Registrar meta', kind: 'form', title: 'Registrar venta de ejemplo',
      collection: 'ventas',
      fields: [
        { key: 'producto', label: 'Producto', type: 'text', required: true },
        { key: 'region', label: 'Región', type: 'select', required: true, options: ['Norte', 'Centro', 'Sur', 'Exterior'] },
        { key: 'ventas', label: 'Ventas (USD)', type: 'number', required: true },
        { key: 'variacion', label: 'Variación', type: 'text' },
      ],
    },
    {
      id: 'ranking', label: 'Ranking', kind: 'cards', title: 'Ranking de vendedores', collection: 'vendedores',
      cardTitleKey: 'nombre', cardTextKey: 'detalle', cardBadgeKey: 'posicion',
    },
  ],
  dataset: {
    ventas: [
      { producto: 'Plan Empresas', region: 'Norte', ventas: 482000, variacion: '+9 %' },
      { producto: 'Plan Pyme', region: 'Centro', ventas: 391000, variacion: '+14 %' },
      { producto: 'Soporte Premium', region: 'Sur', ventas: 214000, variacion: '+5 %' },
      { producto: 'Plan Empresas', region: 'Exterior', ventas: 305000, variacion: '+21 %' },
      { producto: 'Capacitación', region: 'Centro', ventas: 96000, variacion: '-3 %' },
      { producto: 'Plan Pyme', region: 'Norte', ventas: 258000, variacion: '+11 %' },
      { producto: 'Soporte Premium', region: 'Centro', ventas: 187000, variacion: '+7 %' },
    ],
    vendedores: [
      { nombre: 'Gabriela Núñez', detalle: '$ 612.000 vendidos', posicion: 'Puesto 1' },
      { nombre: 'Rodrigo Parra', detalle: '$ 548.000 vendidos', posicion: 'Puesto 2' },
      { nombre: 'Elena Cortés', detalle: '$ 497.000 vendidos', posicion: 'Puesto 3' },
    ],
  },
}

