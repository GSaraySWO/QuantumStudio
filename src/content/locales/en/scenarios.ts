import type { Messages } from '@/i18n/messages'

/** English dictionary (scenarios). Scenario titles are product names (A24, pending) and keep their value. */
export const scenarios: Messages['scenarios'] = {
  selector: {
    title: 'Quantum Studio',
    subtitle: 'Modernize legacy systems. Build the next generation of applications.',
    eyebrow: 'AI-assisted demonstration',
  },
  modernization: {
    title: 'Quantum App Modernization',
    navLabel: 'Modernization',
    description: 'Assess a legacy system and get a simulated report with modernization recommendations.',
    action: 'Start modernization',
    badges: { assessment: 'Assessment', aws: 'AWS' },
  },
  'new-app': {
    title: 'Quantum Solution Development',
    navLabel: 'Development',
    description: 'Start from a template or from your own requirements and get an application, an AWS architecture and a cost comparison.',
    action: 'Start development',
    badges: { ai: 'AI-powered' },
  },
}
