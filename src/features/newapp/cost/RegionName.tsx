import { useT } from '@/hooks/useT'
import type { RegionDescriptor } from '@/types'

export function RegionName({ region }: { region: RegionDescriptor }) {
  const t = useT()
  return <>{region.id === 'sa-east-1' ? t('cost.chileRegion') : region.displayName}</>
}
