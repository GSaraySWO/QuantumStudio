import { useEffect, useRef, type FormEvent } from 'react'
import { SelectField } from '@/components/form/SelectField'
import { TextArea } from '@/components/form/TextArea'
import { TextInput } from '@/components/form/TextInput'
import { useT } from '@/hooks/useT'
import { customRequirementsRules } from '@/domain/validation'
import type { BusinessDomainId } from '@/types'
import type { CustomRequirementsForm as FormApi } from '../hooks/useCustomRequirementsForm'
import { ListField } from './ListField'

/** Dominios de negocio en orden estable; la etiqueta se resuelve en el idioma activo (Req 8.5). */
const DOMAIN_IDS: readonly BusinessDomainId[] = [
  'finance',
  'insurance',
  'health',
  'retail',
  'logistics',
  'manufacturing',
  'education',
  'human-resources',
  'professional-services',
  'public-sector',
  'telecom',
  'other',
]

interface CustomRequirementsFormProps {
  form: FormApi
  /** Se llama al enviar el formulario (Enter en un campo o el botón de generar). */
  onSubmit: () => void
}

/** Formulario de requisitos personalizados con validación al salir del campo y al enviar (Req 8). El texto se muestra siempre como texto plano. */
export function CustomRequirementsForm({ form, onSubmit }: CustomRequirementsFormProps) {
  const t = useT()
  const rules = customRequirementsRules
  const domainOptions = DOMAIN_IDS.map((value) => ({ value, label: t(`newapp.businessDomain.${value}`) }))
  const { draft, errors } = form
  const container = useRef<HTMLFormElement>(null)

  // Mueve el foco al primer control inválido cuando el formulario lo solicita (Req 8.12).
  useEffect(() => {
    if (!form.focusRequest) return
    container.current?.querySelector<HTMLElement>(`[data-focus-key="${form.focusRequest.key}"]`)?.focus()
  }, [form.focusRequest])

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    onSubmit()
  }

  return (
    <form ref={container} noValidate onSubmit={handleSubmit} aria-label={t('newapp.form.title')} className="space-y-6">
      <TextInput
        label={t('newapp.form.name')}
        hint={t('newapp.form.nameHint')}
        required
        value={draft.name}
        maxLength={rules.name.max}
        error={errors.name ? t.error(errors.name) : undefined}
        onChange={(event) => form.setText('name', event.target.value)}
        onBlur={() => form.blur('name')}
        data-focus-key="name"
        autoComplete="off"
      />
      <TextArea
        label={t('newapp.form.description')}
        hint={t('newapp.form.descriptionHint')}
        required
        showCounter
        rows={4}
        value={draft.description}
        maxLength={rules.description.max}
        error={errors.description ? t.error(errors.description) : undefined}
        onChange={(event) => form.setText('description', event.target.value)}
        onBlur={() => form.blur('description')}
        data-focus-key="description"
      />
      <SelectField
        label={t('newapp.form.domain')}
        required
        options={domainOptions}
        value={draft.domain === '' ? undefined : draft.domain}
        onValueChange={(value) => {
          form.setText('domain', value)
          form.blur('domain')
        }}
        error={errors.domain ? t.error(errors.domain) : undefined}
        focusKey="domain"
      />
      {draft.domain === 'other' ? (
        <TextInput
          label={t('newapp.form.domainOther')}
          hint={t('newapp.form.domainOtherHint')}
          required
          value={draft.domainOther}
          maxLength={rules.domainOther.max}
          error={errors.domainOther ? t.error(errors.domainOther) : undefined}
          onChange={(event) => form.setText('domainOther', event.target.value)}
          onBlur={() => form.blur('domainOther')}
          data-focus-key="domainOther"
          autoComplete="off"
        />
      ) : null}
      <ListField
        name="objectives"
        legend={t('newapp.form.objectives')}
        hint={t('newapp.form.listHint', { min: rules.objectives.minItems, max: rules.objectives.maxItems })}
        values={draft.objectives}
        errors={errors.objectives}
        minItems={rules.objectives.minItems}
        maxItems={rules.objectives.maxItems}
        itemMaxLength={rules.objectives.item.max}
        itemLabel={(n) => t('newapp.form.objectivesItem', { n })}
        addLabel={t('newapp.form.objectivesAdd')}
        removeLabel={(n) => t('newapp.form.objectivesRemove', { n })}
        onChange={(index, value) => form.setItem('objectives', index, value)}
        onAdd={() => form.addItem('objectives')}
        onRemove={(index) => form.removeItem('objectives', index)}
        onBlur={() => form.blur('objectives')}
      />
      <ListField
        name="features"
        legend={t('newapp.form.features')}
        hint={t('newapp.form.listHint', { min: rules.features.minItems, max: rules.features.maxItems })}
        values={draft.features}
        errors={errors.features}
        minItems={rules.features.minItems}
        maxItems={rules.features.maxItems}
        itemMaxLength={rules.features.item.max}
        itemLabel={(n) => t('newapp.form.featuresItem', { n })}
        addLabel={t('newapp.form.featuresAdd')}
        removeLabel={(n) => t('newapp.form.featuresRemove', { n })}
        onChange={(index, value) => form.setItem('features', index, value)}
        onAdd={() => form.addItem('features')}
        onRemove={(index) => form.removeItem('features', index)}
        onBlur={() => form.blur('features')}
      />
      <ListField
        name="userTypes"
        legend={t('newapp.form.userTypes')}
        hint={t('newapp.form.listHint', { min: rules.userTypes.minItems, max: rules.userTypes.maxItems })}
        values={draft.userTypes}
        errors={errors.userTypes}
        minItems={rules.userTypes.minItems}
        maxItems={rules.userTypes.maxItems}
        itemMaxLength={rules.userTypes.item.max}
        itemLabel={(n) => t('newapp.form.userTypesItem', { n })}
        addLabel={t('newapp.form.userTypesAdd')}
        removeLabel={(n) => t('newapp.form.userTypesRemove', { n })}
        onChange={(index, value) => form.setItem('userTypes', index, value)}
        onAdd={() => form.addItem('userTypes')}
        onRemove={(index) => form.removeItem('userTypes', index)}
        onBlur={() => form.blur('userTypes')}
      />
    </form>
  )
}
