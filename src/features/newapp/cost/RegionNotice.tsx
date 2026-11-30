import { DisclaimerBanner } from '@/components/common/DisclaimerBanner'
import { useT } from '@/hooks/useT'

/** Aviso de que los precios estimados no son oficiales. */
export function RegionNotice() {
  const t = useT()
  return (
    <section aria-label={t('cost.noticeLabel')} className="space-y-2">
      <DisclaimerBanner>{t('cost.notice.illustrative')}</DisclaimerBanner>
    </section>
  )
}
