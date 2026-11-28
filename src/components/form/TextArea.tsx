import type { ComponentProps } from 'react'
import { Textarea } from '@/components/ui/textarea'
import { Field, type FieldProps } from './Field'
type TextareaProps = Omit<ComponentProps<typeof Textarea>, 'id' | 'required' | 'aria-describedby' | 'aria-invalid' | 'aria-required'>
export interface TextAreaProps extends TextareaProps, Pick<FieldProps, 'label' | 'hint' | 'error' | 'required'> {
  fieldClassName?: string
  /** Muestra el contador. Requiere `value` controlado. */
  showCounter?: boolean
}
/**
 * Campo multilínea. Con `showCounter` y `maxLength` muestra el contador. El límite no se aplica con `maxLength`
 * del navegador para poder informar el exceso en lugar de truncar la entrada en silencio; `maxLength` se usa solo como referencia.
 */
export function TextArea({ label, hint, error, required, fieldClassName, showCounter, maxLength, value, ...textareaProps }: TextAreaProps) {
  const counter = showCounter && maxLength !== undefined && typeof value === 'string' ? { current: value.length, max: maxLength } : undefined
  return (
    <Field label={label} hint={hint} error={error} required={required} counter={counter} className={fieldClassName}>
      {(control) => <Textarea {...control} value={value} {...textareaProps} />}
    </Field>
  )
}
