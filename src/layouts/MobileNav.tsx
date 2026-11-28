import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { useT } from '@/hooks/useT'
import { cn } from '@/utils/cn'
import { PreferenceControls } from '@/components/common/PreferenceControls'
import { NAV_ITEMS } from './navItems'

/** Menú lateral para pantallas menores a 1024 px (design 13.3). `Header` lo monta solo por debajo de ese ancho. */
export function MobileNav() {
  const t = useT()
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t('shell.nav.openMenu')} className="text-white hover:bg-white/10 hover:text-white">
          <Menu className="size-6" aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right">
        <SheetHeader>
          <SheetTitle>{t('shell.nav.menuTitle')}</SheetTitle>
          <SheetDescription>{t('shell.nav.menuDescription')}</SheetDescription>
        </SheetHeader>
        <nav aria-label={t('shell.nav.menuTitle')} className="mt-6">
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex min-h-12 items-center rounded-lg px-3 text-base font-medium hover:bg-accent',
                      isActive && 'bg-primary-soft text-primary',
                    )
                  }
                >
                  {t(item.labelKey)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <PreferenceControls variant="sheet" className="mt-6 border-t pt-6" />
      </SheetContent>
    </Sheet>
  )
}
