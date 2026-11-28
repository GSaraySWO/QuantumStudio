import { Outlet } from 'react-router-dom'
import { PageContainer } from '@/components/layout/PageContainer'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { useRouteFocus } from '@/hooks/useRouteFocus'
import { Footer } from './Footer'
import { Header } from './Header'
import { MAIN_CONTENT_ID, SkipLink } from './SkipLink'

/** Estructura común: skip link, encabezado, contenido y pie (design 13.1). */
export function AppShell() {
  useDocumentTitle()
  useRouteFocus()

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-primary-soft/70 via-background to-background">
      <SkipLink />
      <Header />
      <PageContainer as="main" id={MAIN_CONTENT_ID} className="flex-1 py-8 md:py-12">
        <Outlet />
      </PageContainer>
      <Footer />
    </div>
  )
}
