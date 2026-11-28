import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useT } from '@/hooks/useT'
import { Field, type FieldProps } from './Field'
export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}
export interface SelectFieldProps extends Pick<FieldProps, 'label' | 'hint' | 'error' | 'required'> {
  options: readonly SelectOption[]
  value: string | undefined
  onValueChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  name?: string
  fieldClassName?: string
  /** Identifica el control para moverle el foco desde un formulario (atributo data-focus-key). */
  focusKey?: string
}
/** Selector sobre Radix Select con etiqueta, ayuda y error enlazados al `combobox`. */
export function SelectField({
  label,
  hint,
  error,
  required,
  options,
  value,
  onValueChange,
  placeholder,
  disabled,
  name,
  fieldClassName,
  focusKey,
}: SelectFieldProps) {
  const t = useT()
  return (
    <Field label={label} hint={hint} error={error} required={required} className={fieldClassName}>
      {(control) => (
        <Select value={value} onValueChange={onValueChange} disabled={disabled} name={name}>
          <SelectTrigger {...control} data-focus-key={focusKey}>
            <SelectValue placeholder={placeholder ?? t('common.form.selectPlaceholder')} />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
    </Field>
  )
}

