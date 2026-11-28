import { render, screen } from '@/test/render'
import { Plus } from 'lucide-react'
import { describe, expect, it } from 'vitest'
import { axe } from 'vitest-axe'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageContainer } from '@/components/layout/PageContainer'
import { Section } from '@/components/layout/Section'
import { IconButton } from './IconButton'
import { ICON_MAP, IconByKey } from './IconByKey'
import { LabeledValue } from './LabeledValue'
import { PageHeading } from './PageHeading'
import { TruncatedText } from './TruncatedText'
const LONG = 'AplicacionConUnNombreExtremadamenteLargoSinEspaciosParaProbarElDesbordamientoEnContenedoresEstrechos'
describe('Layout primitives (Task 4.2)', () => {
  it('mantiene la jerarquía: un h1 de página, h2 de sección y h3 internos', async () => {
    const { container } = render(
      <PageContainer as="main">
        <PageHeading title="Título de página" description="Descripción" />
        <Section title="Resumen">
          <Card>
            <CardHeader>
              <CardTitle>Tarjeta</CardTitle>
            </CardHeader>
            <CardContent>Contenido</CardContent>
          </Card>
        </Section>
      </PageContainer>,
    )
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 2, name: 'Resumen' })).toBeInTheDocument()
    expect(await axe(container)).toHaveNoViolations()
  })
  it('PageHeading puede recibir foco programático', () => {
    render(<PageHeading title="Pantalla" />)
    const h1 = screen.getByRole('heading', { level: 1, name: 'Pantalla' })
    h1.focus()
    expect(h1).toHaveFocus()
  })
  it('Section sin título usa aria-label como nombre de región', () => {
    render(<Section aria-label="Escenarios">contenido</Section>)
    expect(screen.getByRole('region', { name: 'Escenarios' })).toBeInTheDocument()
  })
  it('Card interactive añade elevación al hover y foco; default no', () => {
    render(
      <>
        <Card data-testid="a" variant="interactive" />
        <Card data-testid="b" />
      </>,
    )
    expect(screen.getByTestId('a').className).toContain('hover:shadow-raised')
    expect(screen.getByTestId('b').className).not.toContain('hover:shadow-raised')
  })
  it('LabeledValue asocia etiqueta y valor y permite romper texto largo', async () => {
    const { container } = render(<LabeledValue label="Nombre" value={LONG} />)
    expect(screen.getByText('Nombre').tagName).toBe('DT')
    const value = screen.getByText(LONG)
    expect(value.tagName).toBe('DD')
    expect(value).toHaveClass('break-words', 'min-w-0')
    expect(await axe(container)).toHaveNoViolations()
  })
  describe('TruncatedText', () => {
    it('modo wrap rompe palabras largas para no desbordar un contenedor de 320 px', () => {
      render(
        <div style={{ width: 320 }}>
          <TruncatedText text={LONG} />
        </div>,
      )
      expect(screen.getByText(LONG)).toHaveClass('min-w-0', 'max-w-full', 'break-words')
    })
    it('modo truncate recorta visualmente y conserva el texto completo accesible', () => {
      render(<TruncatedText text={LONG} mode="truncate" />)
      const el = screen.getByText(LONG)
      expect(el).toHaveClass('truncate')
      expect(el).toHaveAttribute('title', LONG)
    })
  })
  describe('IconByKey', () => {
    it('icono decorativo se oculta a lectores de pantalla y acompaña a un texto', async () => {
      const { container } = render(
        <p>
          <IconByKey iconKey="database" decorative />
          Base de datos
        </p>,
      )
      expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
      expect(await axe(container)).toHaveNoViolations()
    })
    it('icono solitario expone nombre accesible', () => {
      render(<IconByKey iconKey="cloud" label="Nube" />)
      expect(screen.getByRole('img', { name: 'Nube' })).toBeInTheDocument()
    })
    it('el compilador exige nombre accesible o decorative', () => {
      // Solo verificación de tipos: la función nunca se ejecuta.
      const typeOnly = () => (
        <>
          {/* @ts-expect-error falta label o decorative */}
          <IconByKey iconKey="cloud" />
          {/* @ts-expect-error label y decorative no se combinan */}
          <IconByKey iconKey="cloud" decorative label="x" />
        </>
      )
      expect(typeOnly).toBeTypeOf('function')
    })
    it('resuelve todas las claves del mapa', () => {
      for (const key of Object.keys(ICON_MAP) as (keyof typeof ICON_MAP)[]) {
        const { container, unmount } = render(<IconByKey iconKey={key} decorative />)
        expect(container.querySelector('svg')).not.toBeNull()
        unmount()
      }
    })
  })
  describe('IconButton', () => {
    it('expone el nombre accesible y es un botón de 44 px en móvil', () => {
      render(<IconButton icon={Plus} label="Agregar" />)
      const button = screen.getByRole('button', { name: 'Agregar' })
      expect(button).toHaveAttribute('type', 'button')
      expect(button).toHaveClass('size-11')
    })
    it('el compilador exige label', () => {
      const typeOnly = () => (
        // @ts-expect-error falta label
        <IconButton icon={Plus} />
      )
      expect(typeOnly).toBeTypeOf('function')
    })
  })
})
