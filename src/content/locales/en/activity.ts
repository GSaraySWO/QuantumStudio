import type { Messages } from '@/i18n/messages'

/** Activity messages by step; `{name}` is the application or source name. */
const activityFor = (topic: string) => ({
  m1: `Stage: ${topic} for {name}…`,
  m2: `Process for {name}: ${topic}…`,
  m3: `Step for {name}: ${topic}…`,
})

export const activity: Messages['activity'] = {
  assessment: {
    'read-source-code': activityFor('source code'),
    'read-documentation': activityFor('technical documentation'),
    'understand-architecture': activityFor('application architecture'),
    'evaluate-dependencies': activityFor('technology dependencies'),
    'evaluate-rules': activityFor('modernization criteria'),
    'identify-technical-debt': activityFor('technical debt'),
    'generate-recommendations': activityFor('modernization recommendations'),
    'generate-report': activityFor('reference report'),
  },
  generation: {
    'analyze-requirements': activityFor('business requirements'),
    'define-architecture': activityFor('application architecture'),
    'design-data': activityFor('data structures'),
    'generate-synthetic-data': activityFor('included data'),
    'create-screens': activityFor('application screens'),
    'implement-logic': activityFor('application features'),
    'refine-ux': activityFor('user experience'),
    'validate-functionality': activityFor('application functionality'),
    'generate-application': activityFor('application file'),
    'prepare-cloud-architecture': activityFor('proposed cloud architecture'),
  },
}
