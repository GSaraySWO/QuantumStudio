import { useId, useMemo } from 'react'
import { IconByKey, isIconKey } from '@/components/common/IconByKey'
import { useT } from '@/hooks/useT'
import type { TFunction } from '@/i18n/translator'
import { describeConnection, layoutDiagram, nodeName } from '@/domain/architecture'
import { useBreakpoint } from '@/hooks/useBreakpoint'
import type { ArchitectureDefinition, ArchitectureNodeId, DiagramLayout } from '@/types'
import { architectureDiagramTitle, architectureTextAlternative } from './architectureText'
import { CONNECTION_STYLES } from './connectionStyles'

const ICON_SIZE = 20
const DESKTOP_MIN_WIDTH_RATIO = 0.75

interface ArchitectureDiagramProps {
  architecture: ArchitectureDefinition
  className?: string
}

/** Divide una etiqueta en líneas de hasta `max` caracteres sin cortar palabras. */
export function wrapLabel(text: string, max: number): string[] {
  const lines: string[] = []
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const last = lines[lines.length - 1]
    if (last !== undefined && last.length + 1 + word.length <= max) lines[lines.length - 1] = `${last} ${word}`
    else lines.push(word)
  }
  return lines
}

interface NodeInfo {
  name: string
  layerTitle: string
  iconKey: string
}

function describeNode(t: TFunction, architecture: ArchitectureDefinition, id: ArchitectureNodeId): NodeInfo {
  if (id === 'users') return { name: t('architecture.usersName'), layerTitle: '', iconKey: 'users' }
  const service = architecture.services.find((s) => s.id === id)
  const layer = architecture.layers.find((l) => l.id === service?.layer)
  return { name: t.text(nodeName(architecture.services, id)), layerTitle: layer ? t(layer.titleKey) : '', iconKey: service?.iconKey ?? 'cloud' }
}

function Node({ box, info }: { box: DiagramLayout['nodes'][number]; info: NodeInfo }) {
  return (
    <g transform={`translate(${box.x} ${box.y})`} data-node={box.id}>
      <rect width={box.width} height={box.height} rx={10} className="fill-card stroke-foreground" strokeWidth={1.5} />
      <g transform="translate(10 8)" className="text-primary">
        {isIconKey(info.iconKey) ? <IconByKey iconKey={info.iconKey} decorative className="size-5" /> : null}
      </g>
      {info.layerTitle ? (
        <text x={10 + ICON_SIZE + 6} y={23} fontSize={10} className="fill-muted-foreground">
          {info.layerTitle}
        </text>
      ) : null}
      <text x={10} y={box.height - 12} fontSize={12} fontWeight={600} className="fill-foreground">
        {info.name}
      </text>
    </g>
  )
}

/**
 * Diagrama SVG de la arquitectura (design 11.3, Req 11.8 a 11.10, 11.13 a 11.15). Sin recursos externos:
 * los iconos son componentes Lucide empaquetados. Por debajo de 768 px usa el diseño vertical apilado.
 */
export function ArchitectureDiagram({ architecture, className }: ArchitectureDiagramProps) {
  const t = useT()
  const title = architectureDiagramTitle(t, architecture)
  const breakpoint = useBreakpoint()
  const mode: DiagramLayout['mode'] = breakpoint === 'mobile' ? 'mobile' : 'desktop'
  const layout = useMemo(() => layoutDiagram(architecture, mode), [architecture, mode])
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const titleId = `${uid}-title`
  const descId = `${uid}-desc`
  const markerId = `${uid}-arrow`
  const connectionById = new Map(architecture.connections.map((c) => [c.id, c]))
  const firstNode = layout.nodes[0]

  return (
    <div
      className={className}
      // La región con desplazamiento es enfocable para poder recorrerla con el teclado (WCAG 2.1.1).
      {...(mode === 'desktop' ? { role: 'region', 'aria-label': title, tabIndex: 0 } : {})}
      data-mode={mode}
    >
      <div className={mode === 'desktop' ? 'overflow-x-auto rounded-xl border bg-surface p-2' : 'rounded-xl border bg-surface p-2'}>
        <svg
          role="img"
          aria-labelledby={titleId}
          aria-describedby={descId}
          viewBox={`0 0 ${layout.width} ${layout.height}`}
          preserveAspectRatio="xMidYMin meet"
          className={mode === 'desktop' ? 'h-auto w-full' : 'mx-auto h-auto w-full max-w-sm'}
          style={mode === 'desktop' ? { minWidth: Math.round(layout.width * DESKTOP_MIN_WIDTH_RATIO) } : undefined}
        >
          <title id={titleId}>{title}</title>
          <desc id={descId}>{architectureTextAlternative(t, architecture)}</desc>
          <defs>
            <marker id={markerId} markerWidth={10} markerHeight={10} refX={9} refY={5} orient="auto" markerUnits="userSpaceOnUse">
              <path d="M0 0 L10 5 L0 10 z" className="fill-foreground" />
            </marker>
          </defs>
          <g data-layer="edges">
            {layout.edges.map((edge) => {
              const connection = connectionById.get(edge.connectionId)
              if (!connection) return null
              const style = CONNECTION_STYLES[connection.kind]
              return (
                <g key={edge.connectionId} data-connection={connection.id} data-kind={connection.kind}>
                  <title>{t.message(describeConnection(architecture.services, connection))}</title>
                  <path
                    d={edge.path}
                    fill="none"
                    className="stroke-foreground"
                    strokeWidth={style.strokeWidth}
                    strokeDasharray={style.dashArray}
                    strokeLinecap={style.linecap}
                    strokeLinejoin="round"
                    markerEnd={style.double ? undefined : `url(#${markerId})`}
                  />
                  {style.double ? (
                    <path d={edge.path} fill="none" className="stroke-surface" strokeWidth={2} markerEnd={`url(#${markerId})`} />
                  ) : null}
                </g>
              )
            })}
          </g>
          <g data-layer="nodes">
            {layout.nodes.map((box) => (
              <Node key={box.id} box={box} info={describeNode(t, architecture, box.id)} />
            ))}
          </g>
          {/* Insignias y etiquetas sobre los nodos para que ningún nodo las tape. */}
          <g data-layer="labels">
            {layout.edges.map((edge) => {
              const connection = connectionById.get(edge.connectionId)
              if (!connection) return null
              const desktop = mode === 'desktop'
              // En móvil solo las conexiones rectas, dentro de la columna de nodos, tienen espacio para el texto.
              const showText = desktop || (firstNode ? edge.labelX > firstNode.x && edge.labelX < firstNode.x + firstNode.width : false)
              return (
                <g key={edge.connectionId} data-label-for={connection.id}>
                  {showText
                    ? wrapLabel(t(connection.labelKey), desktop ? 15 : 28).map((line, i) => (
                        <text
                          key={i}
                          x={desktop ? edge.labelX : edge.labelX + 16}
                          y={desktop ? edge.labelY + 24 + i * 13 : edge.labelY + 4 + i * 13}
                          textAnchor={desktop ? 'middle' : 'start'}
                          fontSize={11}
                          paintOrder="stroke"
                          strokeWidth={4}
                          strokeLinejoin="round"
                          className="fill-foreground stroke-surface"
                        >
                          {line}
                        </text>
                      ))
                    : null}
                  <circle cx={edge.labelX} cy={edge.labelY} r={10} className="fill-foreground stroke-surface" strokeWidth={2} />
                  <text x={edge.labelX} y={edge.labelY + 4} textAnchor="middle" fontSize={11} fontWeight={700} className="fill-background">
                    {connection.order}
                  </text>
                </g>
              )
            })}
          </g>
        </svg>
      </div>
    </div>
  )
}
