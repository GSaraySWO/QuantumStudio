import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useT } from '@/hooks/useT'
import type { MessageDescriptor } from '@/types'
export type Politeness = 'polite' | 'assertive'
/** Un anuncio es texto ya resuelto o un descriptor, que se resuelve con el traductor vigente al enviarlo (design 20.3). */
export type Announcement = string | MessageDescriptor
type Announce = (message: Announcement, politeness?: Politeness) => void
const LiveAnnouncerContext = createContext<Announce | null>(null)
interface Messages {
  polite: string
  assertive: string
}
/** Alterna un espacio no separable para que lectores de pantalla repitan un mensaje idéntico. */
const REPEAT_MARKER = '\u00A0'
/**
 * Región viva global (Req 17.5, 18.7). Los mensajes `polite` no interrumpen; `assertive` se reserva para errores.
 * Las dos regiones existen siempre en el DOM: una región viva insertada junto con su contenido no se anuncia.
 * `announce` tiene identidad estable: un cambio de idioma no lo cambia y, por tanto, no vuelve a ejecutar
 * los efectos que lo usan. Un cambio de idioma tampoco reenvía mensajes ya anunciados.
 */
export function LiveAnnouncerProvider({ children }: { children: ReactNode }) {
  const t = useT()
  const translatorRef = useRef(t)
  useEffect(() => {
    translatorRef.current = t
  }, [t])
  const [messages, setMessages] = useState<Messages>({ polite: '', assertive: '' })
  const announce = useCallback<Announce>((announcement, politeness = 'polite') => {
    const message = typeof announcement === 'string' ? announcement : translatorRef.current.message(announcement)
    setMessages((prev) => ({
      ...prev,
      [politeness]: prev[politeness] === message ? message + REPEAT_MARKER : message,
    }))
  }, [])
  const value = useMemo(() => announce, [announce])
  return (
    <LiveAnnouncerContext.Provider value={value}>
      {children}
      <div className="sr-only" data-testid="live-announcer">
        <div role="status" aria-live="polite" aria-atomic="true">
          {messages.polite}
        </div>
        <div role="alert" aria-live="assertive" aria-atomic="true">
          {messages.assertive}
        </div>
      </div>
    </LiveAnnouncerContext.Provider>
  )
}
export function useAnnounce(): Announce {
  const announce = useContext(LiveAnnouncerContext)
  if (!announce) {
    throw new Error('useAnnounce debe usarse dentro de <LiveAnnouncerProvider>. Envuelva la aplicación con el proveedor.')
  }
  return announce
}
