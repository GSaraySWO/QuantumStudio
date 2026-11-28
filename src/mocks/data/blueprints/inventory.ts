import type { Blueprint } from '@/domain/html/blueprint'
import { templateDescriptions } from '../templateDescriptions'

export const inventoryBlueprint: Blueprint = {
  title: 'Control de Inventario',
  description: templateDescriptions.inventory,
  domainLabel: 'Logística y almacenes',
  accent: '#047857',
  userTypes: ['Bodeguero', 'Jefe de bodega', 'Comprador'],
  features: ['Existencias', 'Movimientos', 'Reposición'],
  views: [
    {
      id: 'panel', label: 'Panel', kind: 'dashboard', title: 'Panel de inventario',
      description: 'Estado general de las bodegas con datos sintéticos.',
      kpis: [
        { label: 'Productos en catálogo', value: '1.842' },
        { label: 'Bajo stock mínimo', value: '17' },
        { label: 'Movimientos hoy', value: '236' },
        { label: 'Valor del inventario', value: '$ 482.300' },
      ],
      collection: 'productos', listKey: 'producto',
    },
    {
      id: 'existencias', label: 'Existencias', kind: 'table', title: 'Existencias por producto',
      description: 'Busque por producto o SKU, filtre por bodega y ordene por cantidad.',
      collection: 'productos', searchable: true, sortable: true, filterKey: 'bodega',
      columns: [
        { key: 'sku', label: 'SKU' }, { key: 'producto', label: 'Producto' },
        { key: 'bodega', label: 'Bodega' }, { key: 'cantidad', label: 'Cantidad' }, { key: 'minimo', label: 'Mínimo' },
      ],
    },
    {
      id: 'movimiento', label: 'Registrar movimiento', kind: 'form', title: 'Nuevo producto o ingreso',
      collection: 'productos',
      fields: [
        { key: 'sku', label: 'SKU', type: 'text', required: true },
        { key: 'producto', label: 'Producto', type: 'text', required: true },
        { key: 'bodega', label: 'Bodega', type: 'select', required: true, options: ['Central', 'Norte', 'Sur'] },
        { key: 'cantidad', label: 'Cantidad', type: 'number', required: true },
        { key: 'minimo', label: 'Mínimo', type: 'number' },
      ],
    },
    {
      id: 'bodegas', label: 'Bodegas', kind: 'cards', title: 'Bodegas', collection: 'bodegas',
      cardTitleKey: 'nombre', cardTextKey: 'detalle', cardBadgeKey: 'ocupacion',
    },
  ],
  dataset: {
    productos: [
      { sku: 'TOR-001', producto: 'Tornillo hexagonal M8', bodega: 'Central', cantidad: 4200, minimo: 1000 },
      { sku: 'TUE-014', producto: 'Tuerca acero M8', bodega: 'Central', cantidad: 850, minimo: 1000 },
      { sku: 'CAB-220', producto: 'Cable eléctrico 2,5 mm', bodega: 'Norte', cantidad: 310, minimo: 150 },
      { sku: 'PIN-305', producto: 'Pintura látex blanca 4 L', bodega: 'Sur', cantidad: 96, minimo: 120 },
      { sku: 'GUA-018', producto: 'Guantes de seguridad', bodega: 'Norte', cantidad: 540, minimo: 200 },
      { sku: 'CAS-007', producto: 'Casco de protección', bodega: 'Sur', cantidad: 75, minimo: 60 },
      { sku: 'LIJ-112', producto: 'Lija de agua grano 180', bodega: 'Central', cantidad: 1320, minimo: 400 },
    ],
    bodegas: [
      { nombre: 'Bodega Central', detalle: 'Recepción y despacho nacional', ocupacion: '82 % ocupada' },
      { nombre: 'Bodega Norte', detalle: 'Distribución zona norte', ocupacion: '64 % ocupada' },
      { nombre: 'Bodega Sur', detalle: 'Distribución zona sur', ocupacion: '71 % ocupada' },
    ],
  },
}

