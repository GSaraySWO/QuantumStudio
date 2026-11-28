import type { Messages } from '@/i18n/messages'

/** Dicionário pt-BR (scenarios). Os títulos dos cenários são nomes de produto (A24, pendente). */
export const scenarios: Messages['scenarios'] = {
  selector: {
    title: 'Quantum Studio',
    subtitle: 'Modernize sistemas legados. Construa a próxima geração de aplicações.',
    eyebrow: 'Demonstração assistida por IA',
  },
  modernization: {
    title: 'Quantum App Modernization',
    navLabel: 'Modernização',
    description: 'Avalie um sistema legado e obtenha um relatório simulado com recomendações de modernização.',
    action: 'Iniciar modernização',
    badges: { assessment: 'Avaliação', aws: 'AWS' },
  },
  'new-app': {
    title: 'Quantum Solution Development',
    navLabel: 'Desenvolvimento',
    description: 'Parta de um modelo ou dos seus próprios requisitos e obtenha uma aplicação, uma arquitetura AWS e uma comparação de custos.',
    action: 'Iniciar desenvolvimento',
    badges: { ai: 'Com IA' },
  },
}
