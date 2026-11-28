import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useT } from '@/hooks/useT'
import type { GeneratedApplication } from '@/types'

/**
 * Vista previa aislada (design 9.4, Req 10.21): el iframe solo existe mientras la vista está visible y usa `sandbox="allow-scripts"`
 * sin `allow-same-origin`, así que corre con origen opaco y no alcanza el estado ni el almacenamiento de Quantum Studio.
 */
export function AppPreview({ app }: { app: GeneratedApplication }) {
  const t = useT()
  const [visible, setVisible] = useState(false)
  return (
    <div className="space-y-3">
      <Button type="button" variant="outline" aria-expanded={visible} aria-controls="app-preview-region" onClick={() => setVisible((v) => !v)}>
        {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
        {visible ? t('newapp.result.previewHide') : t('newapp.result.previewShow')}
      </Button>
      <div id="app-preview-region">
        {visible ? (
          <>
            <p className="mb-2 text-sm text-muted-foreground">{t('newapp.result.previewHint')}</p>
            <iframe
              title={t('a11y.preview.title', { name: app.name })}
              sandbox="allow-scripts"
              srcDoc={app.html}
              loading="lazy"
              className="h-[28rem] w-full rounded-xl border bg-white"
            />
          </>
        ) : null}
      </div>
    </div>
  )
}
