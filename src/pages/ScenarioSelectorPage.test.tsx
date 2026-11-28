import { screen } from '@/test/render'
import userEvent from '@testing-library/user-event'
import { tFor } from '@/test/localeFixtures'
import { renderApp } from '@/test/renderWithRouter'
const esText = tFor('es')

describe('Selector de escenarios', () => {
  it('muestra título, subtítulo y las dos tarjetas', async () => {
    renderApp('/')
    expect(await screen.findByRole('heading', { level: 1, name: 'Quantum Studio' })).toBeInTheDocument()
    expect(screen.getByText('Modernice sistemas heredados. Construya la próxima generación de aplicaciones.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Quantum App Modernization' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Quantum Solution Development' })).toBeInTheDocument()
  })

  it.each([
    ['modernization', esText('shell.routeTitles.modernizationApplications')],
    ['new-app', esText('shell.routeTitles.newAppSource')],
  ] as const)('la tarjeta %s navega a su primera pantalla', async (id, heading) => {
    const user = userEvent.setup()
    renderApp('/')
    await user.click(await screen.findByRole('link', { name: new RegExp(esText(`scenarios.${id}.action`)) }))
    expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeInTheDocument()
  })


  it('se activa con el teclado (Enter) y deja el foco en el h1 de la pantalla siguiente', async () => {
    const user = userEvent.setup()
    renderApp('/')
    const link = await screen.findByRole('link', { name: new RegExp(esText('scenarios.new-app.action')) })
    link.focus()
    await user.keyboard('{Enter}')
    const heading = await screen.findByRole('heading', { level: 1, name: esText('shell.routeTitles.newAppSource') })
    expect(heading).toHaveFocus()
  })

  it('reinicia el flujo al volver con la solicitud de reinicio y retira la solicitud del historial', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/nueva-app/origen')
    await user.click(await screen.findByRole('tab', { name: esText('newapp.source.customTab') }))
    await user.type(screen.getByLabelText(new RegExp(`^${esText('newapp.form.name')}`)), 'Mi app')
    await user.click(screen.getByRole('button', { name: esText('shell.nav.backToStart') }))
    await screen.findByRole('heading', { level: 1, name: esText('scenarios.selector.title') })
    await vi.waitFor(() => expect(router.state.location.state).toBeNull())
    await user.click(screen.getByRole('link', { name: new RegExp(esText('scenarios.new-app.action')) }))
    await user.click(await screen.findByRole('tab', { name: esText('newapp.source.customTab') }))
    expect(screen.getByLabelText(new RegExp(`^${esText('newapp.form.name')}`))).toHaveValue('')
  })
})


