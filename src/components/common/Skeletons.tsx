import type { ReactNode } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { useT } from '@/hooks/useT'
import { cn } from '@/utils/cn'
interface RegionProps {
  /** Texto que anuncian los lectores de pantalla mientras carga. */
  label?: string
  className?: string
  children: ReactNode
}
/** Región de carga: anuncia el estado una sola vez y oculta los bloques decorativos. */
function SkeletonRegion({ label, className, children }: RegionProps) {
  const t = useT()
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">{label ?? t('common.loading')}</span>
      {children}
    </div>
  )
}
interface CountProps {
  label?: string
  className?: string
}
interface RowsProps extends CountProps {
  rows?: number
}
export function ListSkeleton({ rows = 4, label, className }: RowsProps) {
  return (
    <SkeletonRegion label={label} className={cn('space-y-3', className)}>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-3 rounded-lg border bg-card p-4">
          <Skeleton className="size-10 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </SkeletonRegion>
  )
}
interface CardsProps extends CountProps {
  cards?: number
}
export function CardSkeleton({ cards = 3, label, className }: CardsProps) {
  return (
    <SkeletonRegion label={label} className={cn('grid gap-4 md:grid-cols-2 md:gap-6 lg:grid-cols-3', className)}>
      {Array.from({ length: cards }, (_, i) => (
        <div key={i} className="space-y-3 rounded-2xl border bg-card p-4 shadow-card md:p-6">
          <Skeleton className="size-10 rounded-xl" />
          <Skeleton className="h-5 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      ))}
    </SkeletonRegion>
  )
}
interface TableProps extends RowsProps {
  columns?: number
}
export function TableSkeleton({ rows = 5, columns = 4, label, className }: TableProps) {
  return (
    <SkeletonRegion label={label} className={cn('space-y-2 overflow-hidden rounded-xl border bg-card p-3', className)}>
      <div className="flex gap-3">
        {Array.from({ length: columns }, (_, i) => (
          <Skeleton key={i} className="h-5 flex-1" />
        ))}
      </div>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="flex gap-3">
          {Array.from({ length: columns }, (_, c) => (
            <Skeleton key={c} className="h-4 flex-1" />
          ))}
        </div>
      ))}
    </SkeletonRegion>
  )
}
interface FormProps extends CountProps {
  fields?: number
}
export function FormSkeleton({ fields = 3, label, className }: FormProps) {
  return (
    <SkeletonRegion label={label} className={cn('space-y-5', className)}>
      {Array.from({ length: fields }, (_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-11 w-full rounded-lg md:h-10" />
        </div>
      ))}
      <Skeleton className="h-11 w-40 rounded-lg" />
    </SkeletonRegion>
  )
}
interface SimulationProps extends CountProps {
  steps?: number
}
export function SimulationSkeleton({ steps = 8, label, className }: SimulationProps) {
  return (
    <SkeletonRegion label={label} className={cn('space-y-4', className)}>
      <Skeleton className="h-3 w-full rounded-full" />
      <div className="space-y-3">
        {Array.from({ length: steps }, (_, i) => (
          <div key={i} className="flex items-center gap-3">
            <Skeleton className="size-5 shrink-0 rounded-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ))}
      </div>
    </SkeletonRegion>
  )
}
