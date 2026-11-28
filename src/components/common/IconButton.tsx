import { forwardRef, type ComponentProps } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
type ButtonProps = Omit<ComponentProps<typeof Button>, 'size' | 'children' | 'aria-label'>
interface IconButtonProps extends ButtonProps {
  icon: LucideIcon
  /** Nombre accesible obligatorio: un botón solo con icono no tiene texto visible. */
  label: string
}
/** Botón con solo icono. `label` es obligatorio para el tipo, así no se puede omitir el nombre accesible. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ icon: Icon, label, variant = 'ghost', type = 'button', ...props }, ref) => (
    <Button ref={ref} size="icon" variant={variant} type={type} aria-label={label} {...props}>
      <Icon className="size-5" aria-hidden="true" />
    </Button>
  ),
)
IconButton.displayName = 'IconButton'
