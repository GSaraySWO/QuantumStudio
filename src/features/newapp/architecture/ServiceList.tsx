import { IconByKey, isIconKey } from '@/components/common/IconByKey'
import { Badge } from '@/components/ui/badge'
import { useT } from '@/hooks/useT'
import type { ArchitectureDefinition } from '@/types'


/** Servicios seleccionados con su responsabilidad en la aplicación generada (Req 11.11). */
export function ServiceList({ architecture }: { architecture: ArchitectureDefinition }) {
  const t = useT()
  const layerTitle = (id: string) => {
    const layer = architecture.layers.find((candidate) => candidate.id === id)
    return layer ? t(layer.titleKey) : ''
  }
  return (
    <section aria-labelledby="service-list-title" className="space-y-3">
      <h3 id="service-list-title" className="text-base font-semibold">
        {t('architecture.servicesTitle')}
      </h3>
      <ul className="grid gap-3 md:grid-cols-2">
        {architecture.services.map((service) => (
          <li key={service.id} data-service={service.id} className="space-y-2 rounded-xl border bg-card p-4 shadow-card">
            <div className="flex flex-wrap items-center gap-2">
              {isIconKey(service.iconKey) ? <IconByKey iconKey={service.iconKey} decorative className="size-5 text-primary" /> : null}
              <span className="font-semibold">{service.name}</span>
              <Badge variant="outline">
                {t('architecture.serviceLayer')}: {layerTitle(service.layer)}
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              <span className="sr-only">{t('architecture.serviceResponsibility')}: </span>
              {t.message(service.responsibility)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}
