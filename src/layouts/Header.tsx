import { Link, NavLink } from 'react-router-dom'
import { Sparkles } from 'lucide-react'
import { ROUTES } from '@/app/routes'
import { PageContainer } from '@/components/layout/PageContainer'
import { useT } from '@/hooks/useT'
import { useBreakpoint } from '@/hooks/useBreakpoint'
import { cn } from '@/utils/cn'
import { PreferenceControls } from '@/components/common/PreferenceControls'
import { MobileNav } from './MobileNav'
import { NAV_ITEMS } from './navItems'
function InlineNav() {
  const t = useT()
  return (
    <nav aria-label={t('shell.nav.mainLabel')}>
      <ul className="flex items-center gap-1">
        {NAV_ITEMS.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex min-h-10 items-center rounded-lg px-3.5 text-sm font-medium text-white/80 transition-colors hover:bg-white/10 hover:text-white',
                  isActive && 'bg-white/15 text-white',
                )
              }
            >
              {t(item.labelKey)}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
export function Header() {
  // Desde 1024 px la navegación es inline; por debajo, un menú lateral. Solo uno está en el DOM (design D7).
  const t = useT()
  const isDesktop = useBreakpoint() === 'desktop'
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-900 text-white shadow-card">
      <PageContainer className="flex min-h-16 items-center justify-between gap-4">
        <Link to={ROUTES.home} className="flex min-h-11 min-w-0 items-center gap-2.5 rounded-lg text-base font-semibold sm:text-lg">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-accent-ai to-accent-cyan">
            <Sparkles className="size-4" aria-hidden="true" />
          </span>
          <span className="truncate">{t('common.brand.studio')}</span>
        </Link>
        {isDesktop ? (
          <div className="flex min-w-0 flex-wrap items-center justify-end gap-x-4 gap-y-2">
            <InlineNav />
            <PreferenceControls variant="header" />
          </div>
        ) : (
          <MobileNav />
        )}
      </PageContainer>
    </header>
  )
}
