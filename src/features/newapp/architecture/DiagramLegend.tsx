import { useT } from '@/hooks/useT'
import type { ConnectionKind } from '@/types'
import { CONNECTION_KIND_ORDER, CONNECTION_STYLES } from './connectionStyles'


interface DiagramLegendProps {
  /** Tipos presentes en el diagrama. Si se omite, se muestran todos. */
  kinds?: readonly ConnectionKind[]
}

function LineSample({ kind }: { kind: ConnectionKind }) {
  const style = CONNECTION_STYLES[kind]
  return (
    <svg width={56} height={12} viewBox="0 0 56 12" aria-hidden="true" focusable="false" className="shrink-0">
      <path
        d="M2 6 H54"
        fill="none"
        className="stroke-foreground"
        strokeWidth={style.strokeWidth}
        strokeDasharray={style.dashArray}
        strokeLinecap={style.linecap}
      />
      {style.double ? <path d="M2 6 H54" fill="none" className="stroke-surface" strokeWidth={2} /> : null}
    </svg>
  )
}

/** Leyenda por estilo de línea y por número, no solo por color (Req 11.10). */
export function DiagramLegend({ kinds }: DiagramLegendProps) {
  const t = useT()
  const visible = CONNECTION_KIND_ORDER.filter((kind) => !kinds || kinds.includes(kind))
  return (
    <section aria-labelledby="diagram-legend-title" className="space-y-2">
      <h3 id="diagram-legend-title" className="text-base font-semibold">
        {t('architecture.diagramLegendTitle')}
      </h3>
      <ul className="grid gap-2 sm:grid-cols-2">
        {visible.map((kind) => (
          <li key={kind} data-kind={kind} className="flex items-center gap-3 text-sm">
            <LineSample kind={kind} />
            <span>
              <span className="font-medium">{t(`architecture.connectionKinds.${kind}.name`)}</span>
              <span className="text-muted-foreground">: {t(`architecture.connectionKinds.${kind}.style`)}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <span
          aria-hidden="true"
          className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-foreground text-[11px] font-bold text-background"
        >
          1
        </span>
        {t('architecture.legendNumbers')}
      </p>
    </section>
  )
}
