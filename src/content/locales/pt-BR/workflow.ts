import type { Messages } from '@/i18n/messages'

/** Dicionário pt-BR (workflow). */
export const workflow: Messages['workflow'] = {
  assessment: {
    steps: {
      'read-source-code': { name: 'Leitura do código-fonte' },
      'read-documentation': { name: 'Leitura da documentação técnica' },
      'understand-architecture': { name: 'Compreensão da arquitetura da aplicação' },
      'evaluate-dependencies': { name: 'Avaliação das dependências tecnológicas' },
      'evaluate-rules': { name: 'Avaliação das regras de modernização' },
      'identify-technical-debt': { name: 'Identificação da dívida técnica' },
      'generate-recommendations': { name: 'Geração de recomendações de modernização' },
      'generate-report': { name: 'Geração do relatório de avaliação' },
    },
  },
  generation: {
    steps: {
      'analyze-requirements': { name: 'Análise dos requisitos de negócio' },
      'define-architecture': { name: 'Definição da arquitetura da aplicação' },
      'design-data': { name: 'Projeto das estruturas de dados e relacionamentos' },
      'generate-synthetic-data': { name: 'Geração de dados sintéticos' },
      'create-screens': { name: 'Criação das telas da aplicação' },
      'implement-logic': { name: 'Implementação da lógica de negócio' },
      'refine-ux': { name: 'Refinamento de UI/UX' },
      'validate-functionality': { name: 'Validação da funcionalidade da aplicação' },
      'generate-application': { name: 'Geração da aplicação final' },
      'prepare-cloud-architecture': { name: 'Preparação da arquitetura em nuvem proposta' },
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
    title: 'Cancelar a simulação em andamento?',
    description: 'Se sair agora, a simulação será cancelada e o progresso será perdido.',
    confirm: 'Cancelar simulação',
    stay: 'Continuar aqui',
  },
  simulation: {
    stepAnnouncement: 'Etapa {position} de {total}: {label}',
    currentStep: 'Etapa {position} de {total}: {label}',
    completedAnnouncement: 'Simulação concluída.',
    failedAnnouncement: 'A simulação falhou. {message}',
    waiting: 'Preparando a simulação…',
    liveRegion: 'Estado da simulação',
    percentValue: '{percent:percent}',
    activityLabel: 'Atividade atual',
    errorTitle: 'A simulação foi interrompida',
    failedStep: 'Etapa com erro: {label}',
    completedTitle: 'Simulação concluída',
    progressBar: 'Progresso da simulação',
    stepList: 'Etapas da simulação',
  },
}
