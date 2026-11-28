import type { ComponentType } from 'react'
import { createBrowserRouter, createMemoryRouter, type RouteObject } from 'react-router-dom'
import { AppShell } from '@/layouts/AppShell'
import { RouteFallback } from '@/layouts/RouteFallback'
import ErrorScreen from '@/pages/ErrorScreen'
import { ROUTES, type RouteHandle } from './routes'

type PageModule = { default: ComponentType }

/** Carga perezosa por ruta (Req 19.5). */
const lazyPage = (load: () => Promise<PageModule>): Pick<RouteObject, 'lazy'> => ({
  lazy: async () => ({ Component: (await load()).default }),
})


const handle = (value: RouteHandle): RouteHandle => value

export const routes: RouteObject[] = [
  {
    element: <AppShell />,
    hydrateFallbackElement: <RouteFallback />,
    errorElement: <ErrorScreen />,
    children: [
      {
        path: ROUTES.home,
        handle: handle({ titleKey: 'shell.routeTitles.home' }),
        ...lazyPage(() => import('@/pages/ScenarioSelectorPage')),
      },
      {
        path: ROUTES.modernization.applications,
        handle: handle({ titleKey: 'shell.routeTitles.modernizationApplications', scenario: 'modernization', stepIndex: 0 }),
        ...lazyPage(() => import('@/features/modernization/pages/LegacySelectionPage')),
      },
      {
        path: ROUTES.modernization.assessment,
        handle: handle({ titleKey: 'shell.routeTitles.modernizationAssessment', scenario: 'modernization', stepIndex: 1 }),
        ...lazyPage(() => import('@/features/modernization/pages/AssessmentPage')),
      },
      {
        path: ROUTES.modernization.report,
        handle: handle({ titleKey: 'shell.routeTitles.modernizationReport', scenario: 'modernization', stepIndex: 2 }),
        ...lazyPage(() => import('@/features/modernization/pages/ReportPage')),
      },
      {
        path: ROUTES.newApp.source,
        handle: handle({ titleKey: 'shell.routeTitles.newAppSource', scenario: 'new-app', stepIndex: 0 }),
        ...lazyPage(() => import('@/features/newapp/pages/AppSourcePage')),
      },
      {
        path: ROUTES.newApp.generation,
        handle: handle({ titleKey: 'shell.routeTitles.newAppGeneration', scenario: 'new-app', stepIndex: 1 }),
        ...lazyPage(() => import('@/features/newapp/pages/GenerationPage')),
      },
      {
        path: ROUTES.newApp.result,
        handle: handle({ titleKey: 'shell.routeTitles.newAppResult', scenario: 'new-app', stepIndex: 2 }),
        ...lazyPage(() => import('@/features/newapp/pages/ResultPage')),
      },
      {
        path: '*',
        handle: handle({ titleKey: 'shell.routeTitles.notFound' }),
        ...lazyPage(() => import('@/pages/NotFoundPage')),
      },
    ],
  },
]

export const createAppRouter = () => createBrowserRouter(routes)

/** Router en memoria para pruebas. */
export const createTestRouter = (initialEntries: string[] = ['/']) =>
  createMemoryRouter(routes, { initialEntries })

