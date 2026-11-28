import type { Messages } from '@/i18n/messages'

/** English dictionary (workflow). */
export const workflow: Messages['workflow'] = {
  assessment: {
    steps: {
      'read-source-code': { name: 'Reading the source code' },
      'read-documentation': { name: 'Reading the technical documentation' },
      'understand-architecture': { name: 'Understanding the application architecture' },
      'evaluate-dependencies': { name: 'Evaluating technology dependencies' },
      'evaluate-rules': { name: 'Evaluating modernization rules' },
      'identify-technical-debt': { name: 'Identifying technical debt' },
      'generate-recommendations': { name: 'Generating modernization recommendations' },
      'generate-report': { name: 'Generating the assessment report' },
    },
  },
  generation: {
    steps: {
      'analyze-requirements': { name: 'Analyzing the business requirements' },
      'define-architecture': { name: 'Defining the application architecture' },
      'design-data': { name: 'Designing data structures and relationships' },
      'generate-synthetic-data': { name: 'Generating synthetic data' },
      'create-screens': { name: 'Creating the application screens' },
      'implement-logic': { name: 'Implementing the business logic' },
      'refine-ux': { name: 'Refining the UI/UX' },
      'validate-functionality': { name: 'Validating the application functionality' },
      'generate-application': { name: 'Generating the final application' },
      'prepare-cloud-architecture': { name: 'Preparing the proposed cloud architecture' },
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
    title: 'Cancel the running simulation?',
    description: 'If you leave now, the simulation will be cancelled and its progress will be lost.',
    confirm: 'Cancel simulation',
    stay: 'Stay here',
  },
  simulation: {
    stepAnnouncement: 'Step {position} of {total}: {label}',
    currentStep: 'Step {position} of {total}: {label}',
    completedAnnouncement: 'Simulation completed.',
    failedAnnouncement: 'The simulation failed. {message}',
    waiting: 'Preparing the simulation…',
    liveRegion: 'Simulation status',
    percentValue: '{percent:percent}',
    activityLabel: 'Current activity',
    errorTitle: 'The simulation stopped',
    failedStep: 'Failed step: {label}',
    completedTitle: 'Simulation completed',
    progressBar: 'Simulation progress',
    stepList: 'Simulation steps',
  },
}
