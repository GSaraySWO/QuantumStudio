import { useId } from 'react'
import { CircleAlert, Plus, Trash2 } from 'lucide-react'
import { IconButton } from '@/components/common/IconButton'
import { TextInput } from '@/components/form/TextInput'
import { Button } from '@/components/ui/button'
import type { ListErrors } from '@/domain/validation'
import { useT } from '@/hooks/useT'

interface ListFieldProps {
  /** Clave del campo, usada para `data-focus-key` (`objectives:0`). */
  name: string
  legend: string
  hint: string
  values: readonly string[]
  errors?: ListErrors
  minItems: number
  maxItems: number
  itemMaxLength: number
  itemLabel: (position: number) => string
  addLabel: string
  removeLabel: (position: number) => string
  onChange: (index: number, value: string) => void
  onAdd: () => void
  onRemove: (index: number) => void
  onBlur: () => void
}

/** Lista editable con filas que se agregan y quitan dentro de los límites (Req 8.7 a 8.10, 8.19). Siempre queda una fila. */
export function ListField({
  name, legend, hint, values, errors, minItems, maxItems, itemMaxLength, itemLabel, addLabel, removeLabel, onChange, onAdd, onRemove, onBlur,
}: ListFieldProps) {
  const t = useT()
  const uid = useId()
  const listErrorId = errors?.list ? `${uid}-list-error` : undefined
  const hintId = `${uid}-hint`
  return (
    <fieldset className="min-w-0 space-y-3" aria-describedby={[hintId, listErrorId].filter(Boolean).join(' ')}>
      <legend className="text-sm font-medium">
        {legend}
        <span aria-hidden="true" className="ml-1 text-destructive">*</span>
      </legend>
      <p id={hintId} className="text-sm text-muted-foreground">{hint}</p>
      <ul className="space-y-3">
        {values.map((value, index) => {
          const itemError = errors?.items[index]
          return (
            <li key={index} className="flex items-start gap-2">
              <TextInput
                fieldClassName="min-w-0 flex-1"
                label={itemLabel(index + 1)}
                value={value}
                maxLength={itemMaxLength}
                error={itemError ? t.error(itemError) : undefined}
                required
                onChange={(event) => onChange(index, event.target.value)}
                onBlur={onBlur}
                data-focus-key={`${name}:${index}`}
                autoComplete="off"
              />
              <IconButton
                icon={Trash2}
                label={removeLabel(index + 1)}
                className="mt-7"
                disabled={values.length <= minItems}
                onClick={() => onRemove(index)}
              />
            </li>
          )
        })}
      </ul>
      {errors?.list ? (
        <p id={listErrorId} role="alert" className="flex items-start gap-1.5 text-sm font-medium text-destructive">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{t.error(errors.list)}</span>
        </p>
      ) : null}
      <Button type="button" variant="outline" disabled={values.length >= maxItems} onClick={onAdd}>
        <Plus aria-hidden="true" />
        {addLabel}
      </Button>
    </fieldset>
  )
}
