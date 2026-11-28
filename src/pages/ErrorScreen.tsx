import { Link } from 'react-router-dom'
import { TriangleAlert } from 'lucide-react'
import { ROUTES } from '@/app/routes'
import { buttonVariants } from '@/components/ui/button'
import { useT } from '@/hooks/useT'
import { Footer } from '@/layouts/Footer'
import { Header } from '@/layouts/Header'

/** `errorElement` del router (Req 17.4). Incluye encabezado y pie para no dejar al usuario sin navegación. */
export default function ErrorScreen() {
  const t = useT()
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main id="contenido-principal" className="container flex-1 py-6 md:py-10">
        <div role="alert" className="space-y-4">
          <TriangleAlert className="size-8 text-destructive" aria-hidden="true" />
          <h1 tabIndex={-1} className="text-2xl font-bold md:text-3xl">
            {t('errors.boundary.title')}
          </h1>
          <p className="max-w-3xl text-muted-foreground">{t('errors.boundary.description')}</p>
          <Link to={ROUTES.home} className={buttonVariants()}>
            {t('errors.boundary.action')}
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  )
}
