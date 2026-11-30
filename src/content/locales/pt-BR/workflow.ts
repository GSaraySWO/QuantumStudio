import type { Messages } from '@/i18n/messages'

/** Dicionário pt-BR (workflow). */
export const workflow: Messages['workflow'] = {
  assessment: {
    steps: {
      'read-source-code': { name: 'Código-fonte' },
      'read-documentation': { name: 'Documentação técnica' },
      'understand-architecture': { name: 'Arquitetura da aplicação' },
      'evaluate-dependencies': { name: 'Dependências tecnológicas' },
      'evaluate-rules': { name: 'Critérios de modernização' },
      'identify-technical-debt': { name: 'Dívida técnica' },
      'generate-recommendations': { name: 'Recomendações de modernização' },
      'generate-report': { name: 'Relatório de referência' },
    },
  },
  generation: {
    steps: {
      'analyze-requirements': { name: 'Requisitos de negócios' },
      'define-architecture': { name: 'Arquitetura da aplicação' },
      'design-data': { name: 'Estruturas de dados' },
      'generate-synthetic-data': { name: 'Dados incluídos' },
      'create-screens': { name: 'Telas da aplicação' },
      'implement-logic': { name: 'Funções da aplicação' },
      'refine-ux': { name: 'Experiência do usuário' },
      'validate-functionality': { name: 'Funcionalidade da aplicação' },
      'generate-application': { name: 'Arquivo da aplicação' },
      'prepare-cloud-architecture': { name: 'Arquitetura proposta na nuvem' },
    },
  },
  status: {
    pending: 'Pendente',
    'in-progress': 'Em andamento',
    completed: 'Concluída',
    failed: 'Com erro',
  },
  simulationStatus: {
    idle: 'Não iniciada',
    running: 'Em execução',
    completed: 'Concluída',
    failed: 'Com erro',
  },
  redirect: {
    noApplication: 'Você voltou ao início do fluxo porque não há uma aplicação selecionada.',
    noAssessment: 'Você voltou ao início do fluxo porque ainda não há uma avaliação concluída.',
    noSource: 'Você voltou ao início do fluxo porque não há uma origem de aplicação escolhida.',
    noGeneration: 'Você voltou ao início do fluxo porque ainda não há uma aplicação gerada.',
  },
  leave: {
    title: 'Cancelar o processo em andamento?',
    description: 'Se sair agora, o processo será cancelado e o progresso será perdido.',
    confirm: 'Cancelar processo',
    stay: 'Continuar aqui',
  },
  simulation: {
    stepAnnouncement: 'Etapa {position} de {total}: {label}',
    currentStep: 'Etapa {position} de {total}: {label}',
    completedAnnouncement: 'Processo concluído.',
    failedAnnouncement: 'O processo falhou. {message}',
    waiting: 'Preparando o processo…',
    liveRegion: 'Estado do processo',
    percentValue: '{percent:percent}',
    activityLabel: 'Atividade atual',
    errorTitle: 'O processo foi interrompido',
    failedStep: 'Etapa com erro: {label}',
    completedTitle: 'Processo concluído',
    progressBar: 'Progresso do processo',
    stepList: 'Etapas do processo',
  },
}
