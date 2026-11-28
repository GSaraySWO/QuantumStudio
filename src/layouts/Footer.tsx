import { PageContainer } from '@/components/layout/PageContainer'
import { useT } from '@/hooks/useT'

export function Footer() {
  const t = useT()
  return (
    <footer className="border-t bg-surface">
      <PageContainer className="py-5 text-sm text-muted-foreground">{t('shell.footer.disclaimer')}</PageContainer>
    </footer>
  )
}
