import type { Messages } from '@/i18n/messages'

/** Mensagens de atividade por etapa; `{name}` é o nome da aplicação ou da origem. */
const activityFor = (topic: string) => ({
  m1: `Etapa de ${topic}: {name}…`,
  m2: `Processo para {name}: ${topic}…`,
  m3: `Fase para {name}: ${topic}…`,
})

export const activity: Messages['activity'] = {
  assessment: {
    'read-source-code': activityFor('código-fonte'),
    'read-documentation': activityFor('documentação técnica'),
    'understand-architecture': activityFor('arquitetura da aplicação'),
    'evaluate-dependencies': activityFor('dependências tecnológicas'),
    'evaluate-rules': activityFor('critérios de modernização'),
    'identify-technical-debt': activityFor('dívida técnica'),
    'generate-recommendations': activityFor('recomendações de modernização'),
    'generate-report': activityFor('relatório de referência'),
  },
  generation: {
    'analyze-requirements': activityFor('requisitos de negócios'),
    'define-architecture': activityFor('arquitetura da aplicação'),
    'design-data': activityFor('estruturas de dados'),
    'generate-synthetic-data': activityFor('dados incluídos'),
    'create-screens': activityFor('telas da aplicação'),
    'implement-logic': activityFor('funções da aplicação'),
    'refine-ux': activityFor('experiência do usuário'),
    'validate-functionality': activityFor('funcionalidade da aplicação'),
    'generate-application': activityFor('arquivo da aplicação'),
    'prepare-cloud-architecture': activityFor('arquitetura proposta na nuvem'),
  },
}
