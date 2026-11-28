/** Blueprint de una aplicación personalizada (design 10.1, Req 8.20, 10.9). Determinista: usa un generador con semilla. */
import { generatedAppEs } from './catalogs/es'
import { sourceKey } from '@/domain/source/sourceKey'
import type { CustomRequirements } from '@/types'
import type { Blueprint, DataRow, FormFieldSpec, ColumnSpec } from './blueprint'

const t = generatedAppEs
const ACCENTS = ['#1d4ed8', '#047857', '#7c3aed', '#b45309', '#0e7490', '#be123c', '#4d7c0f'] as const
const MAX_FEATURE_COLUMNS = 3
const MAX_KPIS = 4
const ROW_COUNT = 8

/** Hash FNV-1a de 32 bits para sembrar el generador. */
function seedFrom(text: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i += 1) {
    h = Math.imul(h ^ text.charCodeAt(i), 0x01000193)
  }
  return h >>> 0
}

/** Generador mulberry32: mismo seed, misma secuencia. */
function createRandom(seed: number): () => number {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let r = Math.imul(a ^ (a >>> 15), 1 | a)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

/** Sustituye `{clave}` sin interpretar patrones especiales en los valores. */
function fill(template: string, values: Record<string, string>): string {
  return Object.entries(values).reduce((text, [key, value]) => text.split(`{${key}}`).join(value), template)
}

export function buildCustomBlueprint(requirements: CustomRequirements): Blueprint {
  const random = createRandom(seedFrom(sourceKey({ kind: 'custom', requirements })))
  const int = (min: number, max: number) => min + Math.floor(random() * (max - min + 1))
  const { name, features, userTypes } = requirements
  const domainLabel =
    requirements.domain === 'other' ? (requirements.domainOther ?? '') : generatedAppEs.businessDomain[requirements.domain]
  const accent = ACCENTS[int(0, ACCENTS.length - 1)] ?? ACCENTS[0]

  const featureKeys = features.slice(0, MAX_FEATURE_COLUMNS).map((feature, i) => ({ key: `f${i}`, label: feature }))
  const columns: ColumnSpec[] = [
    { key: 'codigo', label: t.code },
    ...featureKeys,
    { key: 'responsable', label: t.owner },
    { key: 'estado', label: t.status },
  ]
  const registros: DataRow[] = Array.from({ length: ROW_COUNT }, (_, i) => {
    const row: DataRow = { codigo: `REG-${String(i + 1).padStart(3, '0')}` }
    featureKeys.forEach(({ key }) => {
      row[key] = int(10, 999)
    })
    row.responsable = userTypes[i % userTypes.length] ?? ''
    row.estado = t.statuses[int(0, t.statuses.length - 1)] ?? t.statuses[0]
    return row
  })
  const fields: FormFieldSpec[] = [
    { key: 'codigo', label: t.code, type: 'text', required: true },
    ...featureKeys.map(({ key, label }): FormFieldSpec => ({ key, label, type: 'number' })),
    { key: 'responsable', label: t.owner, type: 'select', required: true, options: [...userTypes] },
    { key: 'estado', label: t.status, type: 'select', required: true, options: [...t.statuses] },
  ]

  return {
    title: name,
    description: requirements.description,
    domainLabel,
    accent,
    userTypes: [...userTypes],
    features: [...features],
    views: [
      {
        id: 'panel', label: t.customPanel, kind: 'dashboard', title: t.customPanel,
        description: fill(t.customPanelDescription, { name, domain: domainLabel }),
        kpis: features.slice(0, MAX_KPIS).map((feature) => ({ label: feature, value: String(int(20, 980)) })),
        collection: 'registros', listKey: 'codigo',
      },
      {
        id: 'registros', label: t.customRecords, kind: 'table', title: t.customRecords,
        description: fill(t.customRecordsDescription, { name }),
        collection: 'registros', searchable: true, sortable: true, filterKey: 'estado', columns,
      },
      {
        id: 'nuevo', label: t.customNewRecord, kind: 'form', title: t.customNewRecord,
        description: t.customNewRecordDescription, collection: 'registros', fields,
      },
      {
        id: 'usuarios', label: t.customUsers, kind: 'cards', title: t.customUsers,
        description: fill(t.customUsersDescription, { name }),
        collection: 'usuarios', cardTitleKey: 'nombre', cardTextKey: 'detalle',
      },
    ],
    dataset: {
      registros,
      usuarios: userTypes.map((userType) => ({
        nombre: userType,
        detalle: fill(t.customUserText, { features: features.join(', ') }),
      })),
    },
  }
}