import type { Messages } from '@/i18n/messages'

/** English dictionary (common). */
export const common: Messages['common'] = {
  actions: {
    retry: 'Retry',
    back: 'Back',
    close: 'Close',
    confirm: 'Confirm',
    cancel: 'Cancel',
    continue: 'Continue',
    restart: 'Start over',
    backToStart: 'Back to start',
    dismissNotice: 'Dismiss notice',
  },
  brand: { studio: 'Quantum Studio' },
  loading: 'Loading…',
  states: {
    emptyTitle: 'No results',
    errorTitle: 'The operation could not be completed',
    successTitle: 'Operation completed',
    loadingTitle: 'Loading…',
  },
  form: {
    requiredMarker: 'required',
    selectPlaceholder: 'Select an option',
    charCounter: { one: '{current} of {count} character', other: '{current} of {count} characters' },
    charCounterOver: { one: 'Over the limit by {count} character', other: 'Over the limit by {count} characters' },
  },
  disclaimerLabel: 'Notice',
}
