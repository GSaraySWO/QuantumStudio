import { useT } from '@/hooks/useT'

export const MAIN_CONTENT_ID = 'contenido-principal'

export function SkipLink() {
  const t = useT()
  return (
    <a
      href={`#${MAIN_CONTENT_ID}`}
      className="sr-only rounded-md bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60]"
    >
      {t('shell.skipToContent')}
    </a>
  )
}
