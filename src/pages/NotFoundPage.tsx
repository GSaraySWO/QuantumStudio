import { Link } from 'react-router-dom'
import { PageHeading } from '@/components/common/PageHeading'
import { buttonVariants } from '@/components/ui/button'
import { ROUTES } from '@/app/routes'
import { useT } from '@/hooks/useT'

export default function NotFoundPage() {
  const t = useT()
  return (
    <>
      <PageHeading title={t('errors.notFound.title')} description={t('errors.notFound.description')} />
      <Link to={ROUTES.home} className={buttonVariants()}>
        {t('errors.notFound.action')}
      </Link>
    </>
  )
}
