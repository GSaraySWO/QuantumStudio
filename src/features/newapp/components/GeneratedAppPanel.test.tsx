import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import userEvent from '@testing-library/user-event'
import { fastServices } from '@/test/fastServices'
import { render, screen } from '@/test/render'
import { tFor } from '@/test/localeFixtures'
import type { TemplateId } from '@/types'
import { GeneratedAppPanel } from './GeneratedAppPanel'

const es = tFor('es')
const demos = [
  ['crm', '01_crm_comercial.html'],
  ['inventory', '02_control_inventario.html'],
  ['employees', '03_gestion_empleados.html'],
  ['expenses', '04_gestion_gastos.html'],
  ['sales-dashboard', '05_tablero_ventas.html'],
  ['documents', '06_gestion_documental.html'],
  ['projects', '07_gestion_proyectos.html'],
  ['customer-service', '08_portal_atencion_cliente.html'],
] satisfies [TemplateId, string][]

describe('Demos de las plantillas', () => {
  afterEach(() => vi.unstubAllGlobals())

  it.each(demos)('%s carga su documento real y lo muestra y abre con la misma URL', async (templateId, filename) => {
    const app = await fastServices().applicationGeneration.generateApplication({ kind: 'template', templateId })
    const html = readFileSync(resolve(process.cwd(), 'public', 'qsd', filename), 'utf8')
    expect(app.html).toBe(html)
    expect(app.sizeBytes).toBe(new TextEncoder().encode(html).length)
    const document = new DOMParser().parseFromString(html, 'text/html')
    expect(app.viewNames).toEqual(Array.from(document.querySelectorAll('section.view[data-title]'), (view) => view.getAttribute('data-title')))
    render(<GeneratedAppPanel app={app} loading={false} error={null} onRetry={vi.fn()} />)
    const link = screen.getByRole('link', { name: es('newapp.result.open') })
    expect(link).toHaveAttribute('href', `/qsd/${filename}`)
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link).not.toHaveAttribute('download')
    const iframe = screen.getByTitle(es('a11y.preview.title', { name: app.name }))
    expect(iframe).toHaveAttribute('src', `/qsd/${filename}`)
    expect(iframe).not.toHaveAttribute('srcdoc')
    expect(iframe).not.toHaveAttribute('sandbox')
  })

  it.each([
    ['404', () => Promise.resolve(new Response('', { status: 404 })), 'NOT_FOUND'],
    ['500', () => Promise.resolve(new Response('', { status: 500 })), 'NETWORK'],
    ['red', () => Promise.reject(new TypeError('Failed to fetch')), 'UNKNOWN'],
    ['fallback SPA', () => Promise.resolve(new Response('<html><body><div id="root"></div></body></html>')), 'NOT_FOUND'],
    ['otro demo', () => Promise.resolve(new Response(readFileSync(resolve(process.cwd(), 'public', 'qsd', '02_control_inventario.html'), 'utf8'))), 'NOT_FOUND'],
  ] as const)('rechaza %s y muestra error y reintento sin iframe ni enlace', async (_label, response, code) => {
    vi.stubGlobal('fetch', vi.fn(response))
    const load = fastServices().applicationGeneration.generateApplication({ kind: 'template', templateId: 'crm' })
    await expect(load).rejects.toMatchObject({ code, retryable: true })
    const onRetry = vi.fn()
    render(<GeneratedAppPanel app={null} loading={false} error={{ code, retryable: true }} onRetry={onRetry} />)
    expect(screen.getByRole('alert')).toHaveTextContent(es('newapp.result.appErrorTitle'))
    expect(screen.queryByRole('link', { name: es('newapp.result.open') })).not.toBeInTheDocument()
    expect(document.querySelector('iframe')).toBeNull()
    await userEvent.click(screen.getByRole('button', { name: es('common.actions.retry') }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('aborta una carga obsoleta sin devolver el documento anterior', async () => {
    let finish: ((response: Response) => void) | undefined
    const fetchDemo = vi.fn<typeof fetch>().mockImplementationOnce(() => new Promise((resolve) => { finish = resolve }))
    vi.stubGlobal('fetch', fetchDemo)
    const controller = new AbortController()
    const services = fastServices()
    const pending = services.applicationGeneration.generateApplication({ kind: 'template', templateId: 'crm' }, { signal: controller.signal })
    await vi.waitFor(() => expect(fetchDemo).toHaveBeenCalledOnce())
    controller.abort()
    const rejected = expect(pending).rejects.toMatchObject({ code: 'ABORTED' })
    finish?.(new Response(readFileSync(resolve(process.cwd(), 'public', 'qsd', '01_crm_comercial.html'), 'utf8')))
    await rejected
    expect(fetchDemo.mock.calls[0]?.[1]?.signal?.aborted).toBe(true)
  })
})
