import { render, screen, waitFor } from '@/test/render'
import { RouterProvider, createMemoryRouter, Link, Outlet } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { useDocumentTitle } from './useDocumentTitle'
import { useRouteFocus } from './useRouteFocus'
function Layout() {
  useDocumentTitle()
  useRouteFocus()
  return (
    <>
      <Link to="/b">ir a b</Link>
      <main>
        <Outlet />
      </main>
    </>
  )
}
const router = () =>
  createMemoryRouter(
    [
      {
        element: <Layout />,
        children: [
          { path: '/', handle: { titleKey: 'shell.routeTitles.home' }, element: <h1 tabIndex={-1}>Página A</h1> },
          { path: '/b', handle: { titleKey: 'shell.routeTitles.notFound' }, element: <h1 tabIndex={-1}>Página B</h1> },
        ],
      },
    ],
    { initialEntries: ['/'] },
  )
describe('useDocumentTitle y useRouteFocus', () => {
  it('actualiza el título y mueve el foco al h1 solo tras navegar', async () => {
    const r = router()
    render(<RouterProvider router={r} />)
    expect(document.title).toBe('Seleccionar escenario · Quantum Studio')
    expect(screen.getByRole('heading', { name: 'Página A' })).not.toHaveFocus()
    await r.navigate('/b')
    await waitFor(() => expect(document.title).toBe('Página no encontrada · Quantum Studio'))
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Página B' })).toHaveFocus())
  })
})
