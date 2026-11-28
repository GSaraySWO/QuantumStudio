import { useState } from 'react'
import { render, screen } from '@/test/render'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'
import { tFor } from '@/test/localeFixtures'
import { CharCounter } from './CharCounter'
import { SelectField } from './SelectField'
import { TextArea } from './TextArea'
import { TextInput } from './TextInput'
const esText = tFor('es')
describe('TextInput (Task 4.4)', () => {
  it('asocia la etiqueta con el control', () => {
    render(<TextInput label="Nombre de la aplicación" defaultValue="" />)
    expect(screen.getByLabelText('Nombre de la aplicación')).toBeInstanceOf(HTMLInputElement)
  })
  it('marca obligatorio con asterisco visual, texto para lectores y aria-required', () => {
    render(<TextInput label="Nombre" required />)
    const input = screen.getByRole('textbox', { name: /Nombre/ })
    expect(input).toHaveAttribute('aria-required', 'true')
    expect(input).not.toHaveAttribute('required')
    expect(input).toHaveAccessibleName(/^Nombre\s?\(obligatorio\)$/)
  })
  it('no marca aria-required ni aria-invalid sin necesidad', () => {
    render(<TextInput label="Nombre" />)
    const input = screen.getByLabelText('Nombre')
    expect(input).not.toHaveAttribute('aria-required')
    expect(input).not.toHaveAttribute('aria-invalid')
    expect(input).not.toHaveAttribute('aria-describedby')
  })
  it('enlaza ayuda y error con aria-describedby y marca aria-invalid', () => {
    render(<TextInput label="Correo" hint="Use su correo corporativo" error="Correo no válido" />)
    const input = screen.getByLabelText('Correo')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Use su correo corporativo Correo no válido')
    expect(screen.getByRole('alert')).toHaveTextContent('Correo no válido')
  })
  it('mantiene la interacción del usuario', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(<TextInput label="Nombre" onChange={onChange} />)
    await user.type(screen.getByLabelText('Nombre'), 'abc')
    expect(onChange).toHaveBeenCalledTimes(3)
  })
  it('permite deshabilitar', () => {
    render(<TextInput label="Nombre" disabled />)
    expect(screen.getByLabelText('Nombre')).toBeDisabled()
  })
  it('sin violaciones axe, con y sin error', async () => {
    const { container, rerender } = render(<TextInput label="Nombre" hint="Ayuda" required />)
    expect(await axe(container)).toHaveNoViolations()
    rerender(<TextInput label="Nombre" hint="Ayuda" required error="Obligatorio" />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
describe('CharCounter y TextArea', () => {
  it('el contador es una región cortés (role=status) con el texto en español', () => {
    render(<CharCounter current={12} max={200} />)
    expect(screen.getByRole('status')).toHaveTextContent('12 de 200 caracteres')
  })
  it('al exceder el límite lo indica con texto además de color', () => {
    render(<CharCounter current={205} max={200} />)
    expect(screen.getByRole('status')).toHaveTextContent('Excede el límite por 5 caracteres')
  })
  function Controlled() {
    const [value, setValue] = useState('')
    return <TextArea label="Descripción" value={value} onChange={(e) => setValue(e.target.value)} maxLength={20} showCounter hint="Describa el objetivo" />
  }
  it('actualiza el contador al escribir y asocia etiqueta y ayuda', async () => {
    const user = userEvent.setup()
    render(<Controlled />)
    const area = screen.getByLabelText('Descripción')
    expect(area).toHaveAccessibleDescription('Describa el objetivo')
    expect(screen.getByRole('status')).toHaveTextContent('0 de 20 caracteres')
    await user.type(area, 'Hola')
    expect(screen.getByRole('status')).toHaveTextContent('4 de 20 caracteres')
  })
  it('no trunca la entrada: informa el exceso', async () => {
    const user = userEvent.setup()
    render(<Controlled />)
    await user.type(screen.getByLabelText('Descripción'), 'x'.repeat(22))
    expect(screen.getByRole('status')).toHaveTextContent('Excede el límite por 2 caracteres')
  })
  it('TextInput con maxLength y valor controlado también muestra contador', () => {
    render(<TextInput label="Nombre" value="abc" maxLength={10} onChange={() => {}} />)
    expect(screen.getByRole('status')).toHaveTextContent('3 de 10 caracteres')
  })
  it('error y aria-invalid en TextArea; axe limpio', async () => {
    const { container } = render(<TextArea label="Descripción" error="Es obligatoria" required />)
    expect(screen.getByLabelText(/Descripción/)).toHaveAttribute('aria-invalid', 'true')
    expect(await axe(container)).toHaveNoViolations()
  })
})
describe('SelectField', () => {
  const options = [
    { value: 'finance', label: 'Finanzas' },
    { value: 'health', label: 'Salud' },
  ]
  it('asocia la etiqueta con el combobox y muestra el marcador de posición', () => {
    render(<SelectField label="Dominio" options={options} value={undefined} onValueChange={() => {}} />)
    const trigger = screen.getByRole('combobox', { name: 'Dominio' })
    expect(trigger).toHaveTextContent(esText('common.form.selectPlaceholder'))
  })
  it('se opera con teclado y entrega el valor elegido', async () => {
    const onValueChange = vi.fn()
    const user = userEvent.setup()
    render(<SelectField label="Dominio" options={options} value={undefined} onValueChange={onValueChange} />)
    await user.tab()
    expect(screen.getByRole('combobox')).toHaveFocus()
    await user.keyboard('{Enter}')
    await user.click(await screen.findByRole('option', { name: 'Salud' }))
    expect(onValueChange).toHaveBeenCalledWith('health')
  })
  it('enlaza error y required al combobox; axe limpio', async () => {
    const { container } = render(
      <SelectField label="Dominio" options={options} value="finance" onValueChange={() => {}} error="Seleccione un dominio" hint="Ayuda" required />,
    )
    const trigger = screen.getByRole('combobox')
    expect(trigger).toHaveAttribute('aria-invalid', 'true')
    expect(trigger).toHaveAttribute('aria-required', 'true')
    expect(trigger).toHaveAccessibleDescription('Ayuda Seleccione un dominio')
    expect(await axe(container)).toHaveNoViolations()
  })
})
