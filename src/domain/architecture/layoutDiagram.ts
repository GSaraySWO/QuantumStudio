/**
 * Posiciones de nodos y trazados de aristas (design 11.3, Req 11.13, 11.15). Función pura y determinista.
 * - `desktop`: una columna por capa presente (usuarios, entrega, identidad, API, datos, IA), nodos apilados
 *   dentro de la capa y aristas ortogonales. Cada nodo ocupa una fila fija para que las aristas largas no
 *   crucen otros nodos en los casos del catálogo.
 * - `mobile`: una sola columna dentro de 320 px. Las aristas entre vecinos son rectas; las demás rodean los
 *   nodos por los márgenes laterales.
 */
import type { ArchitectureDefinition, ArchitectureNodeId, DiagramLayout } from '@/types'
import { LAYER_ORDER, SERVICE_LAYERS } from './selectServices'

export const DESKTOP_NODE = { width: 150, height: 64 } as const
export const MOBILE_NODE = { width: 224, height: 56 } as const
export const MOBILE_WIDTH = 320

const PAD = 16
const DESKTOP_GAP_X = 96
const DESKTOP_GAP_Y = 40
const MOBILE_GAP_Y = 40
const MOBILE_LEFT = (MOBILE_WIDTH - MOBILE_NODE.width) / 2

/** Fila de cada nodo dentro de su columna (escritorio). */
const DESKTOP_ROW: Readonly<Record<ArchitectureNodeId, number>> = {
  users: 0,
  cloudfront: 0,
  amplify: 1,
  s3: 2,
  cognito: 1,
  'api-gateway': 0,
  lambda: 1,
  rds: 1,
  dynamodb: 1,
  bedrock: 2,
}

type Point = readonly [number, number]
type NodeBox = DiagramLayout['nodes'][number]
type Edge = DiagramLayout['edges'][number]

/** Convierte puntos en un trazado SVG, sin puntos repetidos. */
function pathOf(points: readonly Point[]): string {
  const clean = points.filter((p, i) => i === 0 || p[0] !== points[i - 1]?.[0] || p[1] !== points[i - 1]?.[1])
  return clean.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ')
}

/** Punto medio del segmento más largo; ahí se coloca la insignia numerada. */
function anchorOf(points: readonly Point[]): { labelX: number; labelY: number } {
  let best = { length: -1, x: points[0]?.[0] ?? 0, y: points[0]?.[1] ?? 0 }
  for (let i = 1; i < points.length; i += 1) {
    const [x1, y1] = points[i - 1] ?? [0, 0]
    const [x2, y2] = points[i] ?? [0, 0]
    const length = Math.abs(x2 - x1) + Math.abs(y2 - y1)
    if (length > best.length) best = { length, x: (x1 + x2) / 2, y: (y1 + y2) / 2 }
  }
  return { labelX: best.x, labelY: best.y }
}

const edgeOf = (connectionId: string, points: readonly Point[]): Edge => ({
  connectionId,
  path: pathOf(points),
  ...anchorOf(points),
})

function layoutDesktop(architecture: ArchitectureDefinition): DiagramLayout {
  const { width: w, height: h } = DESKTOP_NODE
  const layers = LAYER_ORDER.filter((layer) => architecture.services.some((s) => SERVICE_LAYERS[s.id] === layer))
  const columnOf = (id: ArchitectureNodeId): number => (id === 'users' ? 0 : layers.indexOf(SERVICE_LAYERS[id]) + 1)
  const ids: ArchitectureNodeId[] = ['users', ...architecture.services.map((s) => s.id)]
  const nodes: NodeBox[] = ids.map((id) => ({
    id,
    x: PAD + columnOf(id) * (w + DESKTOP_GAP_X),
    y: PAD + DESKTOP_ROW[id] * (h + DESKTOP_GAP_Y),
    width: w,
    height: h,
  }))
  const byId = new Map(nodes.map((node) => [node.id, node]))
  const edges = architecture.connections.map((connection, index) => {
    const from = byId.get(connection.from)
    const to = byId.get(connection.to)
    if (!from || !to) throw new RangeError(`Conexión con nodo inexistente: ${connection.id}`)
    const fromY = from.y + h / 2
    const toY = to.y + h / 2
    const lane = ((index % 5) - 2) * 6
    const fromColumn = columnOf(connection.from)
    const toColumn = columnOf(connection.to)
    if (fromColumn === toColumn) {
      const laneX = from.x - 16 - (index % 3) * 6
      return edgeOf(connection.id, [[from.x, fromY], [laneX, fromY], [laneX, toY], [to.x, toY]])
    }
    if (toColumn > fromColumn) {
      const midX = from.x + w + DESKTOP_GAP_X / 2 + lane
      return edgeOf(connection.id, [[from.x + w, fromY], [midX, fromY], [midX, toY], [to.x, toY]])
    }
    const midX = from.x - DESKTOP_GAP_X / 2 + lane
    return edgeOf(connection.id, [[from.x, fromY], [midX, fromY], [midX, toY], [to.x + w, toY]])
  })
  const rows = Math.max(...nodes.map((node) => DESKTOP_ROW[node.id])) + 1
  return {
    mode: 'desktop',
    width: PAD * 2 + (layers.length + 1) * w + layers.length * DESKTOP_GAP_X,
    height: PAD * 2 + rows * h + (rows - 1) * DESKTOP_GAP_Y,
    nodes,
    edges,
  }
}

function layoutMobile(architecture: ArchitectureDefinition): DiagramLayout {
  const { width: w, height: h } = MOBILE_NODE
  const ids: ArchitectureNodeId[] = ['users', ...architecture.services.map((s) => s.id)]
  const nodes: NodeBox[] = ids.map((id, i) => ({ id, x: MOBILE_LEFT, y: PAD + i * (h + MOBILE_GAP_Y), width: w, height: h }))
  const indexOf = new Map(ids.map((id, i) => [id, i]))
  const edges = architecture.connections.map((connection, index) => {
    const i = indexOf.get(connection.from)
    const j = indexOf.get(connection.to)
    const from = i === undefined ? undefined : nodes[i]
    const to = j === undefined ? undefined : nodes[j]
    if (i === undefined || j === undefined || !from || !to) throw new RangeError(`Conexión con nodo inexistente: ${connection.id}`)
    const centerX = MOBILE_LEFT + w / 2
    if (j === i + 1) return edgeOf(connection.id, [[centerX, from.y + h], [centerX, to.y]])
    const fromY = from.y + h / 2
    const toY = to.y + h / 2
    const lane = 12 + (index % 4) * 8
    if (j > i) {
      const edgeX = MOBILE_LEFT + w
      return edgeOf(connection.id, [[edgeX, fromY], [edgeX + lane, fromY], [edgeX + lane, toY], [edgeX, toY]])
    }
    return edgeOf(connection.id, [[MOBILE_LEFT, fromY], [MOBILE_LEFT - lane, fromY], [MOBILE_LEFT - lane, toY], [MOBILE_LEFT, toY]])
  })
  return {
    mode: 'mobile',
    width: MOBILE_WIDTH,
    height: PAD * 2 + ids.length * h + (ids.length - 1) * MOBILE_GAP_Y,
    nodes,
    edges,
  }
}

export function layoutDiagram(architecture: ArchitectureDefinition, mode: DiagramLayout['mode']): DiagramLayout {
  return mode === 'mobile' ? layoutMobile(architecture) : layoutDesktop(architecture)
}
