import type { Messages } from '@/i18n/messages'

/** English dictionary (shell). Product names and Spanish route paths are not translated. */
export const shell: Messages['shell'] = {
  skipToContent: 'Skip to main content',
  nav: {
    home: 'Home',
    homeLong: 'Home (select a scenario)',
    openMenu: 'Open menu',
    menuTitle: 'Navigation menu',
    menuDescription: 'Quantum Studio main navigation',
    mainLabel: 'Main navigation',
    backToStart: 'Home',
  },
  footer: { disclaimer: 'Demonstration with simulated data' },
  stepOf: 'Step {current} of {total}',
  workflowProgress: 'Workflow progress',
  steps: {
    modernization: { application: 'Application', assessment: 'Assessment', report: 'Report' },
    newApp: { source: 'Source', generation: 'Generation', result: 'Result' },
  },
  preferences: {
    title: 'Preferences',
    language: 'Language',
    theme: 'Theme',
    themeOptions: { light: 'Light', dark: 'Dark', system: 'System' },
    resolvedTheme: { light: 'light', dark: 'dark' },
  },
  documentTitle: '{title} · {brand}',
  routeTitles: {
    home: 'Select a scenario',
    modernizationApplications: 'Modernization: applications',
    modernizationAssessment: 'Modernization: assessment',
    modernizationReport: 'Modernization: report',
    newAppSource: 'Development: source',
    newAppGeneration: 'Development: generation',
    newAppResult: 'Development: result',
    notFound: 'Page not found',
    error: 'Unexpected error',
  },
}
