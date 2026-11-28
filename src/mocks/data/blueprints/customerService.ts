import type { Blueprint } from '@/domain/html/blueprint'
import { templateDescriptions } from '../templateDescriptions'

export const customerServiceBlueprint: Blueprint = {
  title: 'Portal de Atención al Cliente',
  description: templateDescriptions['customer-service'],
  domainLabel: 'Servicio al cliente',
  accent: '#c2410c',
  userTypes: ['Agente de soporte', 'Supervisor', 'Cliente'],
  features: ['Casos', 'Conversaciones', 'Base de conocimiento'],
  views: [
    {
      id: 'resumen', label: 'Resumen', kind: 'dashboard', title: 'Resumen de atención',
      description: 'Operación del día con datos sintéticos.',
      kpis: [
        { label: 'Casos abiertos', value: '58' },
        { label: 'Tiempo medio de respuesta', value: '14 min' },
        { label: 'Satisfacción', value: '4,6 / 5' },
        { label: 'Resueltos por el asistente', value: '41 %' },
      ],
      collection: 'casos', listKey: 'asunto',
    },
    {
      id: 'casos', label: 'Casos', kind: 'table', title: 'Casos de soporte',
      description: 'Busque por asunto o cliente, filtre por prioridad y ordene por antigüedad.',
      collection: 'casos', searchable: true, sortable: true, filterKey: 'prioridad',
      columns: [
        { key: 'asunto', label: 'Asunto' }, { key: 'cliente', label: 'Cliente' },
        { key: 'prioridad', label: 'Prioridad' }, { key: 'horas', label: 'Horas abierto' },
      ],
    },
    {
      id: 'nuevo', label: 'Nuevo caso', kind: 'form', title: 'Registrar caso',
      collection: 'casos',
      fields: [
        { key: 'asunto', label: 'Asunto', type: 'text', required: true },
        { key: 'cliente', label: 'Cliente', type: 'text', required: true },
        { key: 'prioridad', label: 'Prioridad', type: 'select', required: true, options: ['Baja', 'Media', 'Alta', 'Urgente'] },
        { key: 'horas', label: 'Horas abierto', type: 'number' },
      ],
    },
    {
      id: 'conocimiento', label: 'Base de conocimiento', kind: 'cards', title: 'Respuestas sugeridas por el asistente',
      collection: 'articulos', cardTitleKey: 'titulo', cardTextKey: 'respuesta', cardBadgeKey: 'categoria',
    },
  ],
  dataset: {
    casos: [
      { asunto: 'No puedo restablecer mi contraseña', cliente: 'Carla Medina', prioridad: 'Alta', horas: 3 },
      { asunto: 'Factura duplicada', cliente: 'Industrias Maule', prioridad: 'Urgente', horas: 1 },
      { asunto: 'Consulta sobre el plan', cliente: 'Pablo Urrutia', prioridad: 'Baja', horas: 20 },
      { asunto: 'Error al cargar el reporte', cliente: 'Servicios Costa', prioridad: 'Media', horas: 8 },
      { asunto: 'Solicitud de cambio de dirección', cliente: 'Lorena Pizarro', prioridad: 'Baja', horas: 30 },
      { asunto: 'Pedido sin confirmar', cliente: 'Comercial Andes', prioridad: 'Alta', horas: 5 },
      { asunto: 'Cobro no reconocido', cliente: 'Esteban Cruz', prioridad: 'Urgente', horas: 2 },
    ],
    articulos: [
      { titulo: 'Cómo restablecer la contraseña', respuesta: 'Use el enlace de recuperación enviado al correo registrado.', categoria: 'Cuenta' },
      { titulo: 'Corrección de facturas', respuesta: 'Se emite una nota de crédito y una nueva factura en 48 horas.', categoria: 'Facturación' },
      { titulo: 'Cambio de plan', respuesta: 'El cambio se aplica desde el siguiente ciclo de facturación.', categoria: 'Planes' },
    ],
  },
}

