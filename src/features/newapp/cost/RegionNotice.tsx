import { DisclaimerBanner } from '@/components/common/DisclaimerBanner'
import { useT } from '@/hooks/useT'

/** Región que se muestra como alternativa regional; su nombre y código no se traducen. */
const ALTERNATIVE_REGION = 'São Paulo (sa-east-1)'

/** Avisos siempre visibles: no existe una región de AWS en Chile y los precios son ilustrativos (Req 12.9, 12.10). */
export function RegionNotice() {
  const t = useT()
  return (
    <section aria-label={t('cost.noticeLabel')} className="space-y-2">
      <DisclaimerBanner>{t('cost.notice.noChileRegion', { region: ALTERNATIVE_REGION })}</DisclaimerBanner>
      <DisclaimerBanner>{t('cost.notice.illustrative')}</DisclaimerBanner>
    </section>
  )
}
