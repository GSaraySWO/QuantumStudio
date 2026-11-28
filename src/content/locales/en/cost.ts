import type { Messages } from '@/i18n/messages'

/**
 * English dictionary (cost). Region names and codes and the `USD` currency code are not dictionary text.
 * A17 (pending): the wording of `regionalAlternative` and `notice.*` is provisional.
 */
export const cost: Messages['cost'] = {
  title: 'Cost comparison by region',
  description: 'Illustrative monthly estimate of the cost of the proposed services in two AWS Regions.',
  loading: 'Calculating the cost estimate…',
  errorTitle: 'The cost estimate could not be calculated',
  empty: 'There is no cost estimate to show yet.',
  noticeLabel: 'Notices about regions and prices',
  regionalAlternative: 'regional alternative for Chile',
  regionWithSuffix: '{name} — {suffix}',
  notice: {
    noChileRegion: 'AWS has no Region in Chile. {region} is shown as a regional alternative for Chile.',
    illustrative: 'All prices are simulated, illustrative estimates in USD and do not correspond to official AWS prices.',
  },
  usageProfileTitle: 'Assumed usage profile',
  usageProfileDescription: 'Estimates vary according to the selected services and this usage profile.',
  tiers: { small: 'Small', medium: 'Medium', large: 'Large' },
  usageLabels: {
    tier: 'Size',
    monthlyActiveUsers: 'Monthly active users',
    monthlyApiRequests: 'API requests per month',
    storageGb: 'Storage (GB)',
    dataTransferOutGb: 'Data transfer out per month (GB)',
    databaseStorageGb: 'Database storage (GB)',
    monthlyAiRequests: 'AI requests per month',
  },
  driverUnits: {
    monthlyActiveUsers: 'active users/month',
    monthlyApiRequests: 'requests/month',
    storageGb: 'GB stored',
    dataTransferOutGb: 'GB transferred/month',
    databaseStorageGb: 'GB of database',
    monthlyAiRequests: 'AI requests/month',
  },
  basisFixed: 'Fixed monthly charge',
  basisApprox: '≈ {quantity:number} {unit}',
  summaryTitle: 'Monthly cost summary',
  totalLabel: 'Estimated monthly total',
  cheaperBadge: 'Lower cost',
  equalCost: 'Same estimated cost in both regions',
  differenceLabel: 'Difference between totals',
  differenceValue: '{amount} ({percent})',
  tableCaption: 'Estimated monthly cost by service and region, in USD',
  columns: {
    service: 'Service',
    regionUsd: '{region} (USD)',
    difference: 'Difference (USD)',
  },
  regionRowLabel: 'Region',
  differenceRowLabel: 'Difference',
  cardsLabel: 'Estimated monthly cost by service',
  assumptionsTitle: 'Estimate assumptions',
  assumptions: {
    rounding: 'Amounts are calculated in whole cents and rounded once per service (half up).',
    total: 'Each region total is the sum of the amounts shown per service.',
    difference: 'The difference is shown in dollars and as a percentage of the lower total.',
  },
}
