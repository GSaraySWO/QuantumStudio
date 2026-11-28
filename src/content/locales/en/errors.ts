import type { Messages } from '@/i18n/messages'

/** English dictionary (errors). */
export const errors: Messages['errors'] = {
  generic: 'An unexpected error occurred. Please try again.',
  service: {
    SIMULATED_FAILURE: 'The simulation failed at this step. You can retry from the failed step.',
    NETWORK: 'The simulated request could not be completed because of a connection problem.',
    TIMEOUT: 'The operation took longer than expected. Please try again.',
    NOT_FOUND: 'The requested resource was not found.',
    VALIDATION: 'The data entered is not valid. Review the fields and try again.',
    ABORTED: 'The operation was cancelled.',
    UNKNOWN: 'An unexpected error occurred. Please try again.',
  },
  validation: {
    required: 'This field is required.',
    tooShort: 'Enter at least {min} characters.',
    tooLong: 'Enter at most {max} characters.',
    duplicate: 'This item is already in the list.',
    tooFewItems: 'Add at least {min} item(s).',
    tooManyItems: 'Add at most {max} items.',
  },
  notFound: {
    title: 'Page not found',
    description: 'The requested address does not exist in Quantum Studio.',
    action: 'Back to start',
  },
  boundary: {
    title: 'Something went wrong',
    description: 'An unexpected error occurred. You can go back to the start and try again.',
    action: 'Back to start',
  },
}
