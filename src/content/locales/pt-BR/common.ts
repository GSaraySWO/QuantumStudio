import type { Messages } from '@/i18n/messages'

/** Dicionário pt-BR (common). */
export const common: Messages['common'] = {
  actions: {
    retry: 'Tentar novamente',
    back: 'Voltar',
    close: 'Fechar',
    confirm: 'Confirmar',
    cancel: 'Cancelar',
    continue: 'Continuar',
    restart: 'Recomeçar',
    backToStart: 'Voltar ao início',
    dismissNotice: 'Fechar aviso',
  },
  brand: { studio: 'Quantum Studio' },
  loading: 'Carregando…',
  states: {
    emptyTitle: 'Nenhum resultado',
    errorTitle: 'Não foi possível concluir a operação',
    successTitle: 'Operação concluída',
    loadingTitle: 'Carregando…',
  },
  form: {
    requiredMarker: 'obrigatório',
    selectPlaceholder: 'Selecione uma opção',
    charCounter: { one: '{current} de {count} caractere', other: '{current} de {count} caracteres' },
    charCounterOver: { one: 'Excede o limite em {count} caractere', other: 'Excede o limite em {count} caracteres' },
  },
  disclaimerLabel: 'Aviso',
}
