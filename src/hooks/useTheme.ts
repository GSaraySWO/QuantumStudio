import { useContext } from 'react'
import { ThemeContext, type ThemeContextValue } from '@/app/providers/ThemeProvider'

export function useTheme(): ThemeContextValue {
  const value = useContext(ThemeContext)
  if (!value) {
    throw new Error('useTheme debe usarse dentro de <ThemeProvider>. Envuelva la aplicación con el proveedor.')
  }
  return value
}
