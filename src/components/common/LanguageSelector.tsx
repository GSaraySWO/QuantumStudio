import { useId } from 'react'
import { Languages } from 'lucide-react'
import { controlClasses, controlHeightClasses } from '@/components/ui/control'
import { useLocale } from '@/hooks/useLocale'
import { useT } from '@/hooks/useT'
import { isLocale } from '@/i18n/locales'
import { cn } from '@/utils/cn'

interface LanguageSelectorProps {
  className?: string
  /** Variante visual: en el encabezado oscuro o en una superficie normal (menú móvil, pantallas de error). */
  tone?: 'header' | 'surface'
}

/**
 * Selector de idioma (design 23.7, D22): `<select>` nativo con nombre accesible en el idioma activo. Cada opción
 * muestra el nombre del idioma en su propio idioma y lleva su `lang`. Solo llama a `setLocale`; nunca se remonta.
 */
export function LanguageSelector({ className, tone = 'surface' }: LanguageSelectorProps) {
  const t = useT()
  const { locale, setLocale, locales } = useLocale()
  const id = `language-${useId()}`
  return (
    <div className={cn('flex min-w-0 items-center gap-2', className)}>
      <Languages className={cn('size-4 shrink-0', tone === 'header' ? 'text-white/80' : 'text-muted-foreground')} aria-hidden="true" />
      <label htmlFor={id} className={cn('text-sm font-medium', tone === 'header' ? 'sr-only' : 'text-foreground')}>
        {t('shell.preferences.language')}
      </label>
      <select
        id={id}
        value={locale}
        onChange={(event) => {
          if (isLocale(event.target.value)) setLocale(event.target.value)
        }}
        className={cn(controlClasses, controlHeightClasses, 'w-auto min-w-0 max-w-full cursor-pointer pr-8')}
      >
        {locales.map((info) => (
          <option key={info.id} value={info.id} lang={info.id}>
            {info.nativeName}
          </option>
        ))}
      </select>
    </div>
  )
}
