import { useState } from 'react'
import { render, screen, within } from '@/test/render'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { tFor } from '@/test/localeFixtures'
import { ConfirmDialog } from './ConfirmDialog'
import { DisclaimerBanner } from './DisclaimerBanner'
import { CardSkeleton, FormSkeleton, ListSkeleton, SimulationSkeleton, TableSkeleton } from './Skeletons'
import { StatePanel } from './StatePanel'
const esText = tFor('es')
describe('StatePanel (Task 4.3)', () => {
  it('loading, empty y success usan role=status; error usa role=alert', () => {
    const { rerender } = render(<StatePanel kind="loading" title="Cargando datos" />)
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true')
    rerender(<StatePanel kind="empty" title="Sin resultados" />)
    expect(screen.getByRole('status')).not.toHaveAttribute('aria-busy')
    rerender(<StatePanel kind="success" title="Listo" />)
    expect(screen.getByRole('status')).toBeInTheDocument()
    rerender(<StatePanel kind="error" title="Falló" />)
    expect(screen.getByRole('alert')).toBeInTheDocument()
    expect(screen.queryByRole('status')).toBeNull()
  })
  it('error expone el control Reintentar y lo ejecuta con teclado', async () => {
    const onRetry = vi.fn()
    const user = userEvent.setup()
    render(<StatePanel kind="error" title="Falló" description="Detalle" onRetry={onRetry} />)
    const retry = screen.getByRole('button', { name: esText('common.actions.retry') })
    await user.tab()
    expect(retry).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(onRetry).toHaveBeenCalledTimes(1)
  })
  it('solo el estado de error muestra Reintentar', () => {
    render(<StatePanel kind="empty" title="Vacío" onRetry={() => {}} />)
    expect(screen.queryByRole('button')).toBeNull()
  })
  it('acepta acciones adicionales y etiqueta de reintento personalizada', () => {
    render(
      <StatePanel kind="error" title="Falló" onRetry={() => {}} retryLabel="Intentar de nuevo" actions={<button type="button">Volver</button>} />,
    )
    expect(screen.getByRole('button', { name: 'Intentar de nuevo' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Volver' })).toBeInTheDocument()
  })
  it.each(['loading', 'empty', 'error', 'success'] as const)('variante %s sin violaciones axe', async (kind) => {
    const { container } = render(<StatePanel kind={kind} title="Título" description="Descripción" onRetry={() => {}} />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
describe('Skeletons', () => {
  it.each([
    ['lista', <ListSkeleton key="l" />],
    ['tarjetas', <CardSkeleton key="c" />],
    ['tabla', <TableSkeleton key="t" />],
    ['formulario', <FormSkeleton key="f" />],
    ['simulación', <SimulationSkeleton key="s" />],
  ])('variante %s anuncia la carga una sola vez y es accesible', async (_name, ui) => {
    const { container } = render(ui)
    const region = screen.getByRole('status')
    expect(region).toHaveAttribute('aria-busy', 'true')
    expect(within(region).getByText(esText('common.loading'))).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
  it('permite una etiqueta de carga específica', () => {
    render(<CardSkeleton label="Generando aplicación…" cards={2} />)
    expect(screen.getByText('Generando aplicación…')).toBeInTheDocument()
  })
})
describe('DisclaimerBanner', () => {
  it('muestra el texto exacto como nota accesible', async () => {
    const { container } = render(<DisclaimerBanner>{esText('cost.notice.illustrative')}</DisclaimerBanner>)
    expect(screen.getByRole('note', { name: esText('common.disclaimerLabel') })).toHaveTextContent(esText('cost.notice.illustrative'))
    expect(await axe(container)).toHaveNoViolations()
  })
})
function Harness({ onConfirm }: { onConfirm: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Abrir
      </button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="¿Cancelar la simulación en curso?"
        description="Se perderá el progreso."
        onConfirm={onConfirm}
        destructive
      />
    </>
  )
}
describe('ConfirmDialog', () => {
  it('abre como alertdialog con título y descripción, y enfoca la acción segura', async () => {
    const user = userEvent.setup()
    render(<Harness onConfirm={() => {}} />)
    await user.click(screen.getByRole('button', { name: 'Abrir' }))
    const dialog = await screen.findByRole('alertdialog', { name: '¿Cancelar la simulación en curso?' })
    expect(dialog).toHaveAccessibleDescription('Se perderá el progreso.')
    expect(screen.getByRole('button', { name: esText('common.actions.cancel') })).toHaveFocus()
  })
  it('atrapa el foco con Tab', async () => {
    const user = userEvent.setup()
    render(<Harness onConfirm={() => {}} />)
    await user.click(screen.getByRole('button', { name: 'Abrir' }))
    await screen.findByRole('alertdialog')
    for (let i = 0; i < 5; i++) {
      await user.tab()
      expect(screen.getByRole('alertdialog')).toContainElement(document.activeElement as HTMLElement)
    }
  })
  it('Escape cierra y devuelve el foco al elemento que lo abrió', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    render(<Harness onConfirm={onConfirm} />)
    const opener = screen.getByRole('button', { name: 'Abrir' })
    await user.click(opener)
    await screen.findByRole('alertdialog')
    await user.keyboard('{Escape}')
    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(opener).toHaveFocus()
    expect(onConfirm).not.toHaveBeenCalled()
  })
  it('confirmar ejecuta la acción y cierra; cancelar no la ejecuta', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    render(<Harness onConfirm={onConfirm} />)
    await user.click(screen.getByRole('button', { name: 'Abrir' }))
    await user.click(await screen.findByRole('button', { name: esText('common.actions.cancel') }))
    expect(onConfirm).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Abrir' }))
    await user.click(await screen.findByRole('button', { name: esText('common.actions.confirm') }))
    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })
  it('sin violaciones axe estando abierto', async () => {
    const user = userEvent.setup()
    render(<Harness onConfirm={() => {}} />)
    await user.click(screen.getByRole('button', { name: 'Abrir' }))
    const dialog = await screen.findByRole('alertdialog')
    expect(await axe(dialog)).toHaveNoViolations()
  })
})
