import type { Messages } from '@/i18n/messages'

/**
 * Dicionário pt-BR (cost). Nomes e códigos de região e o código de moeda `USD` não são texto do dicionário.
 * A17 (pendente): a redação de `regionalAlternative` e de `notice.*` é provisória.
 */
export const cost: Messages['cost'] = {
  title: 'Comparação de custos por região',
  description: 'Estimativa mensal ilustrativa do custo dos serviços propostos em duas regiões da AWS.',
  loading: 'Calculando a estimativa de custos…',
  errorTitle: 'Não foi possível calcular a estimativa de custos',
  empty: 'Ainda não há uma estimativa de custos para mostrar.',
  noticeLabel: 'Avisos sobre regiões e preços',
  regionalAlternative: 'alternativa regional para o Chile',
  regionWithSuffix: '{name} — {suffix}',
  notice: {
    noChileRegion: 'A AWS não tem uma região no Chile. {region} é exibida como alternativa regional para o Chile.',
    illustrative: 'Todos os preços são estimativas simuladas e ilustrativas em USD e não correspondem a preços oficiais da AWS.',
  },
  usageProfileTitle: 'Perfil de uso presumido',
  usageProfileDescription: 'As estimativas variam conforme os serviços selecionados e este perfil de uso.',
  tiers: { small: 'Pequeno', medium: 'Médio', large: 'Grande' },
  usageLabels: {
    tier: 'Porte',
    monthlyActiveUsers: 'Usuários ativos por mês',
    monthlyApiRequests: 'Solicitações de API por mês',
    storageGb: 'Armazenamento (GB)',
    dataTransferOutGb: 'Transferência de saída por mês (GB)',
    databaseStorageGb: 'Armazenamento de banco de dados (GB)',
    monthlyAiRequests: 'Solicitações de IA por mês',
  },
  driverUnits: {
    monthlyActiveUsers: 'usuários ativos/mês',
    monthlyApiRequests: 'solicitações/mês',
    storageGb: 'GB armazenados',
    dataTransferOutGb: 'GB de transferência/mês',
    databaseStorageGb: 'GB de banco de dados',
    monthlyAiRequests: 'solicitações de IA/mês',
  },
  basisFixed: 'Cobrança fixa mensal',
  basisApprox: '≈ {quantity:number} {unit}',
  summaryTitle: 'Resumo de custos mensais',
  totalLabel: 'Total mensal estimado',
  cheaperBadge: 'Mais econômica',
  equalCost: 'Custo estimado igual nas duas regiões',
  differenceLabel: 'Diferença entre os totais',
  differenceValue: '{amount} ({percent})',
  tableCaption: 'Custo mensal estimado por serviço e região, em USD',
  columns: {
    service: 'Serviço',
    regionUsd: '{region} (USD)',
    difference: 'Diferença (USD)',
  },
  regionRowLabel: 'Região',
  differenceRowLabel: 'Diferença',
  cardsLabel: 'Custo mensal estimado por serviço',
  assumptionsTitle: 'Premissas da estimativa',
  assumptions: {
    rounding: 'Os valores são calculados em centavos inteiros e arredondados uma vez por serviço (metade para cima).',
    total: 'O total de cada região é a soma dos valores exibidos por serviço.',
    difference: 'A diferença é expressa em dólares e como porcentagem em relação ao menor total.',
  },
}
