import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { screen, within } from '@/test/render'
import userEvent from '@testing-library/user-event'
import { axe } from 'vitest-axe'
import { tFor } from '@/test/localeFixtures'
import { renderApp } from '@/test/renderWithRouter'
const esText = tFor('es')

describe('Aplicación base', () => {
  it('muestra el selector de escenarios con landmarks y un único h1', async () => {
    renderApp('/')

    expect(await screen.findByRole('heading', { level: 1, name: esText('scenarios.selector.title') })).toBeInTheDocument()
    expect(screen.getAllByRole('banner')).toHaveLength(1)
    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(screen.getAllByRole('contentinfo')).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByText(esText('shell.footer.disclaimer'))).toBeInTheDocument()
  })

  it('declara el idioma español en index.html', () => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8')
    expect(html).toMatch(/<html lang="es">/)
  })

  it('no tiene violaciones de accesibilidad detectables', async () => {
    const { container } = renderApp('/')
    await screen.findByRole('heading', { level: 1 })
    expect(await axe(container)).toHaveNoViolations()
  })

  it('navega a la primera pantalla de cada escenario y actualiza el título', async () => {
    const user = userEvent.setup()
    renderApp('/')

    await user.click(await screen.findByRole('link', { name: new RegExp(esText('scenarios.modernization.action')) }))
    expect(await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.modernizationApplications') })).toBeInTheDocument()
    expect(document.title).toBe(`${esText('shell.routeTitles.modernizationApplications')} · Quantum Studio`)
  })

  it('muestra la pantalla de ruta inexistente con enlace al inicio', async () => {
    renderApp('/no-existe')
    expect(await screen.findByRole('heading', { level: 1, name: esText('errors.notFound.title') })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: esText('errors.notFound.action') })).toHaveAttribute('href', '/')
  })

  it('redirige las rutas protegidas sin estado al inicio de su flujo con un aviso', async () => {
    renderApp('/nueva-app/resultado')
    expect(await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.newAppSource') })).toBeInTheDocument()
    expect(screen.getByText(esText('workflow.redirect.noGeneration'))).toBeInTheDocument()
  })
  it('abre y cierra el menú móvil con el teclado y devuelve el foco', async () => {
    const user = userEvent.setup()
    renderApp('/')
    await screen.findByRole('heading', { level: 1 })

    const trigger = screen.getByRole('button', { name: esText('shell.nav.openMenu') })
    await user.click(trigger)

    const dialog = await screen.findByRole('dialog', { name: esText('shell.nav.menuTitle') })
    expect(within(dialog).getByRole('link', { name: esText('shell.nav.home') })).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(trigger).toHaveFocus()
  })

  it('el skip link apunta al contenido principal', async () => {
    renderApp('/')
    await screen.findByRole('heading', { level: 1 })
    const skip = screen.getByRole('link', { name: esText('shell.skipToContent') })
    expect(skip).toHaveAttribute('href', '#contenido-principal')
    expect(screen.getByRole('main')).toHaveAttribute('id', 'contenido-principal')
  })
})


