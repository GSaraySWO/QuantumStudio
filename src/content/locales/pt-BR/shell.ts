import type { Messages } from '@/i18n/messages'

/** Dicionário pt-BR (shell). Nomes de produto e rotas em espanhol não são traduzidos. */
export const shell: Messages['shell'] = {
  skipToContent: 'Pular para o conteúdo principal',
  nav: {
    home: 'Início',
    homeLong: 'Início (selecionar cenário)',
    openMenu: 'Abrir menu',
    menuTitle: 'Menu de navegação',
    menuDescription: 'Navegação principal do Quantum Studio',
    mainLabel: 'Navegação principal',
    backToStart: 'Início',
  },
  footer: { disclaimer: 'Demonstração com dados simulados' },
  stepOf: 'Etapa {current} de {total}',
  workflowProgress: 'Progresso do fluxo',
  steps: {
    modernization: { application: 'Aplicação', assessment: 'Avaliação', report: 'Relatório' },
    newApp: { source: 'Origem', generation: 'Geração', result: 'Resultado' },
  },
  preferences: {
    title: 'Preferências',
    language: 'Idioma',
    theme: 'Tema',
    themeOptions: { light: 'Claro', dark: 'Escuro', system: 'Sistema' },
    resolvedTheme: { light: 'claro', dark: 'escuro' },
  },
  documentTitle: '{title} · {brand}',
  routeTitles: {
    home: 'Selecionar cenário',
    modernizationApplications: 'Modernização: aplicações',
    modernizationAssessment: 'Modernização: avaliação',
    modernizationReport: 'Modernização: relatório',
    newAppSource: 'Desenvolvimento: origem',
    newAppGeneration: 'Desenvolvimento: geração',
    newAppResult: 'Desenvolvimento: resultado',
    notFound: 'Página não encontrada',
    error: 'Erro inesperado',
  },
}
