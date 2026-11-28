import type { Blueprint } from '@/domain/html/blueprint'

export const minimalBlueprint = (patch: Partial<Blueprint> = {}): Blueprint => ({
  title: 'Mi <App> & "Co"',
  description: 'Descripción',
  domainLabel: 'Dominio',
  accent: '#112233',
  userTypes: ['Uno'],
  features: ['Una'],
  views: [
    { id: 'a', label: 'Vista A', kind: 'dashboard', title: 'A', kpis: [{ label: 'k', value: '1' }] },
    { id: 'b', label: 'Vista B', kind: 'table', title: 'B', collection: 'c', columns: [{ key: 'x', label: 'X' }], searchable: true },
    { id: 'c', label: 'Vista C', kind: 'cards', title: 'C', collection: 'c', cardTitleKey: 'x' },
  ],
  dataset: { c: [{ x: 'uno' }] },
  ...patch,
})
