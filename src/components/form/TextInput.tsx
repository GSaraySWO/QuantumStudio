import type { ComponentProps } from 'react'
import { Input } from '@/components/ui/input'
import { Field, type FieldProps } from './Field'
type InputProps = Omit<ComponentProps<typeof Input>, 'id' | 'required' | 'aria-describedby' | 'aria-invalid' | 'aria-required'>
export interface TextInputProps extends InputProps, Pick<FieldProps, 'label' | 'hint' | 'error' | 'required'> {
  fieldClassName?: string
}
/**
 * Campo de texto de una línea con etiqueta, ayuda y error enlazados. maxLength solo alimenta el contador:
 * no se aplica en el navegador para poder informar el exceso en lugar de truncar la entrada.
 */
export function TextInput({ label, hint, error, required, fieldClassName, maxLength, value, ...inputProps }: TextInputProps) {
  const counter = maxLength !== undefined && typeof value === 'string' ? { current: value.length, max: maxLength } : undefined
  return (
    <Field label={label} hint={hint} error={error} required={required} counter={counter} className={fieldClassName}>
      {(control) => <Input {...control} value={value} {...inputProps} />}
    </Field>
  )
}
