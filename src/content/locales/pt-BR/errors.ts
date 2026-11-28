import type { Messages } from '@/i18n/messages'

/** Dicionário pt-BR (errors). */
export const errors: Messages['errors'] = {
  generic: 'Ocorreu um erro inesperado. Tente novamente.',
  service: {
    SIMULATED_FAILURE: 'A simulação falhou nesta etapa. Você pode tentar novamente a partir da etapa com falha.',
    NETWORK: 'Não foi possível concluir a solicitação simulada por um problema de conexão.',
    TIMEOUT: 'A operação demorou mais do que o esperado. Tente novamente.',
    NOT_FOUND: 'O recurso solicitado não foi encontrado.',
    VALIDATION: 'Os dados informados não são válidos. Revise os campos e tente novamente.',
    ABORTED: 'A operação foi cancelada.',
    UNKNOWN: 'Ocorreu um erro inesperado. Tente novamente.',
  },
  validation: {
    required: 'Este campo é obrigatório.',
    tooShort: 'Digite pelo menos {min} caracteres.',
    tooLong: 'Digite no máximo {max} caracteres.',
    duplicate: 'Este item já está na lista.',
    tooFewItems: 'Adicione pelo menos {min} item(ns).',
    tooManyItems: 'Adicione no máximo {max} itens.',
  },
  notFound: {
    title: 'Página não encontrada',
    description: 'O endereço solicitado não existe no Quantum Studio.',
    action: 'Voltar ao início',
  },
  boundary: {
    title: 'Algo deu errado',
    description: 'Ocorreu um erro inesperado. Você pode voltar ao início e tentar novamente.',
    action: 'Voltar ao início',
  },
}
