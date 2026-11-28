import { useContext } from 'react'
import { LocaleContext, type LocaleContextValue } from '@/app/providers/LocaleProvider'

export function useLocale(): LocaleContextValue {
  const value = useContext(LocaleContext)
  if (!value) {
    throw new Error('useLocale debe usarse dentro de <LocaleProvider>. Envuelva la aplicación con el proveedor.')
  }
  return value
}
