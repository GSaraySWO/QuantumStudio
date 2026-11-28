import type { Messages } from '@/i18n/messages'

/** Dicionário pt-BR (activity). `{name}` é o nome da aplicação ou da origem, inserido como texto simples. */
export const activity: Messages['activity'] = {
  assessment: {
    'read-source-code': {
      m1: 'Lendo o código-fonte de {name}…',
      m2: 'Percorrendo os módulos e programas de {name} para a análise de código…',
      m3: 'Indexando o código-fonte de {name}…',
    },
    'read-documentation': {
      m1: 'Lendo a documentação técnica de {name}…',
      m2: 'Revisando os manuais e diagramas existentes de {name}…',
      m3: 'Extraindo as regras descritas na documentação de {name}…',
    },
    'understand-architecture': {
      m1: 'Compreendendo a arquitetura de {name}…',
      m2: 'Identificando camadas, componentes e integrações de {name}…',
      m3: 'Mapeando o fluxo de dados da arquitetura de {name}…',
    },
    'evaluate-dependencies': {
      m1: 'Avaliando as dependências tecnológicas de {name}…',
      m2: 'Detectando bibliotecas e versões obsoletas em {name}…',
      m3: 'Analisando dependências externas e compatibilidade de {name}…',
    },
    'evaluate-rules': {
      m1: 'Avaliando as regras de modernização aplicáveis a {name}…',
      m2: 'Comparando {name} com as regras de modernização…',
      m3: 'Priorizando as regras de modernização para {name}…',
    },
    'identify-technical-debt': {
      m1: 'Identificando a dívida técnica de {name}…',
      m2: 'Estimando o esforço da dívida técnica de {name}…',
      m3: 'Classificando os achados de dívida técnica de {name}…',
    },
    'generate-recommendations': {
      m1: 'Gerando recomendações de modernização para {name}…',
      m2: 'Ordenando as recomendações de modernização de {name}…',
      m3: 'Redigindo o caminho de modernização de {name}…',
    },
    'generate-report': {
      m1: 'Gerando o relatório de avaliação de {name}…',
      m2: 'Consolidando os resultados no relatório de {name}…',
      m3: 'Formatando o relatório de avaliação de {name}…',
    },
  },
  generation: {
    'analyze-requirements': {
      m1: 'Analisando os requisitos de negócio de {name}…',
      m2: 'Interpretando os objetivos e funções de {name}…',
      m3: 'Priorizando os requisitos de negócio de {name}…',
    },
    'define-architecture': {
      m1: 'Definindo a arquitetura de {name}…',
      m2: 'Selecionando os componentes da arquitetura de {name}…',
      m3: 'Validando a estrutura da arquitetura de {name}…',
    },
    'design-data': {
      m1: 'Projetando as estruturas de dados de {name}…',
      m2: 'Definindo entidades e relacionamentos de dados de {name}…',
      m3: 'Normalizando o modelo de dados de {name}…',
    },
    'generate-synthetic-data': {
      m1: 'Gerando dados sintéticos para {name}…',
      m2: 'Criando registros de exemplo com dados sintéticos de {name}…',
      m3: 'Verificando a coerência dos dados sintéticos de {name}…',
    },
    'create-screens': {
      m1: 'Criando as telas de {name}…',
      m2: 'Compondo as visualizações e a navegação das telas de {name}…',
      m3: 'Ajustando o layout das telas de {name}…',
    },
    'implement-logic': {
      m1: 'Implementando a lógica de negócio de {name}…',
      m2: 'Conectando formulários e regras da lógica de {name}…',
      m3: 'Programando buscas e filtros da lógica de {name}…',
    },
    'refine-ux': {
      m1: 'Refinando a UI/UX de {name}…',
      m2: 'Ajustando espaçamentos e acessibilidade da interface de {name}…',
      m3: 'Revisando a experiência em celular e computador de {name}…',
    },
    'validate-functionality': {
      m1: 'Validando a funcionalidade de {name}…',
      m2: 'Executando verificações da funcionalidade de {name}…',
      m3: 'Confirmando os fluxos principais de {name}…',
    },
    'generate-application': {
      m1: 'Gerando a aplicação final de {name}…',
      m2: 'Empacotando a aplicação final de {name} em um único arquivo…',
      m3: 'Verificando o arquivo da aplicação final de {name}…',
    },
    'prepare-cloud-architecture': {
      m1: 'Preparando a arquitetura em nuvem proposta para {name}…',
      m2: 'Relacionando os serviços AWS da arquitetura em nuvem de {name}…',
      m3: 'Estimando os custos da arquitetura em nuvem de {name}…',
    },
  },
}
