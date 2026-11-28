import { useT } from '@/hooks/useT'
import type { TFunction } from '@/i18n/translator'
import type { RegionDescriptor } from '@/types'

/**
 * Nombre visible de una región: nombre y código técnicos (sin traducir) más el sufijo traducible, si lo tiene
 * (por ejemplo, "alternativa regional para Chile", A17). Ninguna región se presenta como región de Chile (Req 12.8).
 */
export function regionLabel(t: TFunction, region: RegionDescriptor): string {
  return region.suffixKey ? t('cost.regionWithSuffix', { name: region.displayName, suffix: { key: region.suffixKey } }) : region.displayName
}

export function RegionName({ region }: { region: RegionDescriptor }) {
  const t = useT()
  return <>{regionLabel(t, region)}</>
}
