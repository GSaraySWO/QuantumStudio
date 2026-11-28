import { useT } from '@/hooks/useT'
import { describeConnection } from '@/domain/architecture'
import type { ArchitectureDefinition } from '@/types'


/** Forma textual de las relaciones del diagrama, en orden numérico (Req 11.12). */
export function ConnectionList({ architecture }: { architecture: ArchitectureDefinition }) {
  const t = useT()
  const ordered = [...architecture.connections].sort((a, b) => a.order - b.order)
  return (
    <section aria-labelledby="connection-list-title" className="space-y-3">
      <h3 id="connection-list-title" className="text-base font-semibold">
        {t('architecture.connectionsTitle')}
      </h3>
      <ol className="list-none space-y-1 text-sm">
        {ordered.map((connection) => (
          <li key={connection.id} data-connection={connection.id} data-kind={connection.kind}>
            {t.message(describeConnection(architecture.services, connection))}
          </li>
        ))}
      </ol>
    </section>
  )
}
