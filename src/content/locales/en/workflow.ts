import type { Messages } from '@/i18n/messages'

/** English dictionary (workflow). */
export const workflow: Messages['workflow'] = {
  assessment: {
    steps: {
      'read-source-code': { name: 'Source code' },
      'read-documentation': { name: 'Technical documentation' },
      'understand-architecture': { name: 'Application architecture' },
      'evaluate-dependencies': { name: 'Technology dependencies' },
      'evaluate-rules': { name: 'Modernization criteria' },
      'identify-technical-debt': { name: 'Technical debt' },
      'generate-recommendations': { name: 'Modernization recommendations' },
      'generate-report': { name: 'Reference report' },
    },
  },
  generation: {
    steps: {
      'analyze-requirements': { name: 'Business requirements' },
      'define-architecture': { name: 'Application architecture' },
      'design-data': { name: 'Data structures' },
      'generate-synthetic-data': { name: 'Included data' },
      'create-screens': { name: 'Application screens' },
      'implement-logic': { name: 'Application features' },
      'refine-ux': { name: 'User experience' },
      'validate-functionality': { name: 'Application functionality' },
      'generate-application': { name: 'Application file' },
      'prepare-cloud-architecture': { name: 'Proposed cloud architecture' },
    },
  },
  status: {
    pending: 'Pending',
    'in-progress': 'In progress',
    completed: 'Completed',
    failed: 'Failed',
  },
  simulationStatus: {
    idle: 'Not started',
    running: 'Running',
    completed: 'Completed',
    failed: 'Failed',
  },
  redirect: {
    noApplication: 'You were returned to the start of the workflow because no application is selected.',
    noAssessment: 'You were returned to the start of the workflow because there is no completed assessment yet.',
    noSource: 'You were returned to the start of the workflow because no application source was chosen.',
    noGeneration: 'You were returned to the start of the workflow because there is no generated application yet.',
  },
  leave: {
    title: 'Cancel the running process?',
    description: 'If you leave now, the process will be cancelled and its progress will be lost.',
    confirm: 'Cancel process',
    stay: 'Stay here',
  },
  simulation: {
    stepAnnouncement: 'Step {position} of {total}: {label}',
    currentStep: 'Step {position} of {total}: {label}',
    completedAnnouncement: 'Process completed.',
    failedAnnouncement: 'The process failed. {message}',
    waiting: 'Preparing the process…',
    liveRegion: 'Process status',
    percentValue: '{percent:percent}',
    activityLabel: 'Current activity',
    errorTitle: 'The process stopped',
    failedStep: 'Failed step: {label}',
    completedTitle: 'Process completed',
    progressBar: 'Process progress',
    stepList: 'Process steps',
  },
}
