import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Mueve el foco al `h1` de la página después de cada cambio de ruta (Req 18.6).
 * No actúa en la carga inicial ni cuando solo cambia el hash.
 */
export function useRouteFocus(): void {
  const { pathname } = useLocation()
  const previous = useRef(pathname)

  useEffect(() => {
    if (previous.current === pathname) return
    previous.current = pathname
    document.querySelector<HTMLElement>('main h1')?.focus()
  }, [pathname])
}
