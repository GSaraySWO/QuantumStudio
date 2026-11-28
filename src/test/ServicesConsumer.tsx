/** Consumidor mínimo de servicios para probar la sustitución de implementaciones (tarea 9.8). No importa ningún mock. */
import { useEffect, useState } from 'react'
import { useServices } from '@/app/providers/ServicesProvider'
import { useT } from '@/hooks/useT'
import type { MessageKey } from '@/i18n/keys'
import type { ServiceError } from '@/types'

type State = { status: 'loading' } | { status: 'error'; error: ServiceError } | { status: 'ready'; names: MessageKey[]; templates: number }

export function ServicesConsumer() {
  const t = useT()
  const services = useServices()
  const [state, setState] = useState<State>({ status: 'loading' })
  useEffect(() => {
    const controller = new AbortController()
    const options = { signal: controller.signal }
    Promise.all([services.modernization.listLegacyApplications(options), services.applicationGeneration.listTemplates(options)]).then(
      ([apps, templates]) => setState({ status: 'ready', names: apps.map((a) => a.nameKey), templates: templates.length }),
      (error: ServiceError) => {
        if (error.code !== 'ABORTED') setState({ status: 'error', error })
      },
    )
    return () => controller.abort()
  }, [services])

  if (state.status === 'loading') return <p role="status">Cargando…</p>
  if (state.status === 'error') return <p role="alert">{t.error(state.error)}</p>
  return (
    <div>
      <p data-testid="template-count">{state.templates}</p>
      <ul>
        {state.names.map((name) => (
          <li key={name}>{t(name)}</li>
        ))}
      </ul>
    </div>
  )
}
