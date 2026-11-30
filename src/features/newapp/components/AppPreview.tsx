import { useT } from '@/hooks/useT'
import type { GeneratedApplication } from '@/types'

export function AppPreview({ app }: { app: GeneratedApplication }) {
  const t = useT()
  return (
    <div className="space-y-2">
      <p className="text-sm text-muted-foreground">{t('newapp.result.previewHint')}</p>
      <iframe
        title={t('a11y.preview.title', { name: app.name })}
        src={app.demoUrl}
        className="h-[36rem] w-full scroll-mt-20 rounded-lg border bg-white md:h-[48rem]"
      />
    </div>
  )
}
