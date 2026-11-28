import type { Blueprint } from '@/domain/html/blueprint'
import { templateDescriptions } from '../templateDescriptions'

export const documentsBlueprint: Blueprint = {
  title: 'Gestión Documental',
  description: templateDescriptions.documents,
  domainLabel: 'Gestión del conocimiento',
  accent: '#be123c',
  userTypes: ['Gestor documental', 'Autor', 'Lector'],
  features: ['Repositorio', 'Versiones', 'Resúmenes'],
  views: [
    {
      id: 'panel', label: 'Panel', kind: 'dashboard', title: 'Panel documental',
      description: 'Actividad del repositorio con datos sintéticos.',
      kpis: [
        { label: 'Documentos', value: '4.256' },
        { label: 'Pendientes de revisión', value: '23' },
        { label: 'Subidos esta semana', value: '61' },
        { label: 'Espacio usado', value: '38 GB' },
      ],
      collection: 'documentos', listKey: 'titulo',
    },
    {
      id: 'repositorio', label: 'Repositorio', kind: 'table', title: 'Documentos',
      description: 'Busque por título, filtre por tipo y ordene por versión.',
      collection: 'documentos', searchable: true, sortable: true, filterKey: 'tipo',
      columns: [
        { key: 'titulo', label: 'Título' }, { key: 'tipo', label: 'Tipo' },
        { key: 'autor', label: 'Autor' }, { key: 'version', label: 'Versión' },
      ],
    },
    {
      id: 'subir', label: 'Registrar documento', kind: 'form', title: 'Registrar documento',
      collection: 'documentos',
      fields: [
        { key: 'titulo', label: 'Título', type: 'text', required: true },
        { key: 'tipo', label: 'Tipo', type: 'select', required: true, options: ['Contrato', 'Política', 'Informe', 'Manual'] },
        { key: 'autor', label: 'Autor', type: 'text', required: true },
        { key: 'version', label: 'Versión', type: 'number' },
      ],
    },
    {
      id: 'resumenes', label: 'Resúmenes', kind: 'cards', title: 'Resúmenes automáticos', collection: 'resumenes',
      cardTitleKey: 'titulo', cardTextKey: 'resumen', cardBadgeKey: 'etiqueta',
    },
  ],
  dataset: {
    documentos: [
      { titulo: 'Contrato de servicios 2025', tipo: 'Contrato', autor: 'Pilar Ortega', version: 3 },
      { titulo: 'Política de seguridad de la información', tipo: 'Política', autor: 'Víctor Lagos', version: 5 },
      { titulo: 'Informe anual de sostenibilidad', tipo: 'Informe', autor: 'Nicole Bravo', version: 2 },
      { titulo: 'Manual de inducción', tipo: 'Manual', autor: 'Pilar Ortega', version: 4 },
      { titulo: 'Contrato de arriendo bodega', tipo: 'Contrato', autor: 'Samuel Rivas', version: 1 },
      { titulo: 'Política de viajes', tipo: 'Política', autor: 'Nicole Bravo', version: 2 },
      { titulo: 'Informe de auditoría interna', tipo: 'Informe', autor: 'Víctor Lagos', version: 1 },
    ],
    resumenes: [
      { titulo: 'Contrato de servicios 2025', resumen: 'Define alcance, tarifas y vigencia de 24 meses.', etiqueta: 'Resumen IA' },
      { titulo: 'Política de seguridad', resumen: 'Establece controles de acceso y respuesta a incidentes.', etiqueta: 'Resumen IA' },
      { titulo: 'Informe de sostenibilidad', resumen: 'Resume metas de emisiones y avances por área.', etiqueta: 'Resumen IA' },
    ],
  },
}

