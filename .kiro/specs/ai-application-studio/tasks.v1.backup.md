# Implementation Plan: Quantum Studio

Baseline: `requirements.md` (approved) and `design.md` (recommendations D1 to D15 assumed accepted). If any decision changes, the affected tasks are listed in the "Decision impact" section at the end.

Conventions:
- Windows with PowerShell. Run commands with `;` or separate calls.
- Every phase ends with a checkpoint that runs `npm run typecheck`, `npm run lint` and `npm test`. A task is marked complete only after its acceptance criteria are verified.
- Nothing in this plan deploys or changes AWS resources. Deployment needs separate confirmation.
- Tasks marked with `*` after the checkbox are optional hardening that can be deferred without blocking the demo.

## Overview

This plan implements Quantum Studio in 17 phases, from scaffolding to release readiness. Each phase ends with a checkpoint.

## Task Dependency Graph

Phase 1 (scaffold) → Phase 2 (types, content, utils) → Phase 3 (domain logic) and Phase 4 (service infra, mock data) → Phase 5 (mock services) → Phase 6 (state) → Phase 7 (shell, routing, shared UI) → Phases 8 to 10 (Modernization flow) and Phases 11 to 14 (New App flow, can run in parallel with 8 to 10 after Phase 7) → Phase 15 (cross-cutting) → Phase 16 (journeys and e2e) → Phase 17 (build and release readiness).

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3", "1.4", "1.5", "1.6"] },
    { "id": 1, "tasks": ["2.1", "2.2", "2.3", "2.4", "2.5", "2.6"] },
    { "id": 2, "tasks": ["3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "3.7", "4.1", "4.2", "4.3", "4.4"] },
    { "id": 3, "tasks": ["5.1", "5.2", "5.3", "5.4", "5.5", "5.6", "6.1", "6.2", "6.3", "6.4"] },
    { "id": 4, "tasks": ["7.1", "7.2", "7.3", "7.4", "7.5", "7.6"] },
    { "id": 5, "tasks": ["8.1"] },
    { "id": 6, "tasks": ["9.1", "9.2", "9.3", "9.4", "11.1", "11.2", "11.3", "11.4"] },
    { "id": 7, "tasks": ["10.1", "10.2", "10.3", "10.4", "10.5", "13.1", "13.2", "13.3", "13.4"] },
    { "id": 8, "tasks": ["12.1", "12.2", "14.1", "14.2", "14.3"] },
    { "id": 9, "tasks": ["15.1", "15.2", "15.3", "15.4"] },
    { "id": 10, "tasks": ["16.1", "16.2", "16.3", "16.4", "16.5", "16.6", "16.7", "16.8"] },
    { "id": 11, "tasks": ["17.1", "17.2", "17.3"] }
  ]
}
```

## Tasks

- [ ] 1. Project scaffolding and tooling
  - [ ] 1.1 Create the Vite + React + TypeScript project in the workspace root
    - Initialize with the React TypeScript template, set path alias `@/*` to `src/*`
    - Enable TypeScript `strict` and `noUncheckedIndexedAccess`
    - Add scripts: `dev`, `build`, `preview`, `typecheck`, `lint`, `test`, `test:watch`, `test:e2e`
    - Acceptance: `npm run typecheck` and `npm run build` pass on the empty app
    - _Requirements: 1.1, 1.12, 19.4, 19.8_
  - [ ] 1.2 Configure Tailwind CSS, design tokens and shadcn/ui
    - Add Tailwind, PostCSS, `tailwindcss-animate`, `components.json`
    - Define CSS variables for color, radius, spacing and type scale from design section 13.4 in `src/styles/globals.css`, map them in `tailwind.config.ts`
    - Use the system font stack, no webfont
    - Install only the shadcn components listed in design 13.5
    - Acceptance: a sample page renders tokens, focus ring is visible, no external font or CDN request
    - _Requirements: 1.2, 1.3, 13.1 to 13.6, 19.6_
  - [ ] 1.3 Configure ESLint with dependency boundaries
    - Add `typescript-eslint`, `react-hooks`, `jsx-a11y`
    - Add `no-restricted-imports` so `pages`, `components`, `layouts`, `hooks` and `state` cannot import `@/mocks/**` or `@/services/mock/**`
    - Forbid `any` unless a justified disable comment exists
    - Acceptance: lint passes, a deliberately bad import in a scratch file fails lint
    - _Requirements: 1.7, 1.10, 19.8_
  - [ ] 1.4 Configure Vitest and Testing Library
    - jsdom environment, `src/test/setup.ts` with jest-dom, `matchMediaMock`, `URL.createObjectURL` mock
    - Add `fast-check` and `vitest-axe`
    - Acceptance: a smoke test renders a component and passes
    - _Requirements: 15.11, 20.15, 20.16_
  - [ ] 1.5 Create the folder skeleton from design section 2
    - Create empty folders with `index.ts` barrels where the design lists them
    - Acceptance: structure matches the design, typecheck passes
    - _Requirements: 1.7_
  - [ ] 1.6 Checkpoint: typecheck, lint, test, build all pass

- [ ] 2. Types, content and utilities (depends on 1)
  - [ ] 2.1 Define shared and feature types in `src/types`
    - `StepStatus`, `StepProgress`, `ServiceError`, `ServiceErrorCode`, `ScenarioId`
    - Modernization types: `LegacyApplication`, `CatalogFilters`, `AssessmentStep(Id)`, `AssessmentProgress`, `AssessmentRequest`, `AssessmentResult`, `ReportMetadata`
    - New app types: `ApplicationTemplate`, `TemplateId`, `BusinessDomainId`, `CustomRequirementsDraft`, `CustomRequirements`, `ApplicationSource`, `GenerationStep(Id)`, `GenerationProgress`, `GenerationRequest`, `GenerationResult`, `GeneratedApplication`
    - Architecture and cost types: `ArchitectureService`, `ArchitectureConnection`, `ArchitectureDefinition`, `AwsServiceDescriptor`, `UsageProfile`, `RegionDescriptor`, `CostRow`, `RegionCostEstimate`, `CostCalculationMetadata`, `CostComparison`
    - State types: `SimulationState`, `AsyncResource`, `ModernizationState`, `NewAppState`, `WorkflowState`
    - Acceptance: every interface listed in Requirement 22.1 exists with the field shapes in design section 6
    - _Requirements: 1.8, 22.1, 22.3, 22.4_
  - [ ] 2.2 Define service contracts in `src/services/contracts`
    - `RequestOptions`, `JobCallbacks`, `StepEvent`, `LegacyCatalogApi`, `AssessmentApi`, `ModernizationService`, `TemplateCatalogApi`, `GenerationJobApi`, `HtmlGenerationApi`, `ArchitectureGenerationApi`, `ApplicationGenerationService`, `ReportService`, `CostEstimationService`, `Services`, `MockServiceConfig`, `FailureRule`
    - Acceptance: contracts compile and import nothing from `services/mock`
    - _Requirements: 1.9, 15.2, 15.10, 22.2_
  - [ ] 2.3 Create `content/es.ts` with all Spanish copy
    - Scenario titles and descriptions, step labels for the 8 and 10 steps, status labels, complexity and criticality labels, technology labels, business domain labels, error messages, region labels and the two disclaimers exactly as in design 12.3, route titles
    - Acceptance: typed constant object, no copy duplicated in components
    - _Requirements: 1.7, 12.6 to 12.10, Intro (Spanish UI)_
  - [ ] 2.4 Implement utilities `src/utils`
    - `cn`, `assertNever`, `slugify`, `formatUsd` (cents to `1.234,56`), `formatPercent`, `formatDateTime` (es-CL, local time zone name), `formatDuration`
    - Unit tests: formatting boundaries (0, 1, 99, 100, 123456789 cents), time zone present, slug of accents and spaces
    - _Requirements: 6.10, 12.11, 12.12_
  - [ ] 2.5 Implement `escapeHtml` and `serializeJsonForScript` in `domain/html`
    - Unit tests: `<script>`, quotes, ampersand, backtick, `</script>`, U+2028 and U+2029
    - Property test: escaped output contains no raw `<`, `"`, `'` and the serialized JSON never contains `</script`
    - _Requirements: 8.20, 10.17, 20.9, 20.16_
  - [ ] 2.6 Checkpoint: typecheck, lint, tests pass

- [ ] 3. Pure domain logic (depends on 2)
  - [ ] 3.1 Implement `filterLegacyApplications`
    - Trim and lowercase search, `includes` match (no RegExp), search on name, description and technology label, AND with technology, complexity and criticality filters
    - Unit tests: each filter alone, combined, whitespace-only search, regex metacharacters, clear, empty result
    - Property tests: result subset of input, idempotence, clearing filters returns the original list
    - _Requirements: 4.6 to 4.8, 4.10, 20.4, 20.16, Edge cases 1, 2_
  - [ ] 3.2 Implement custom requirements validation
    - `customRequirementsRules.ts` as the single source of limits
    - `validateCustomRequirements` returning field and item errors, `toCustomRequirements` trimming and dropping empty items, case-insensitive duplicate detection (`es` locale)
    - Unit tests at min-1, min, max, max+1 for every rule, "other" domain, whitespace-only, duplicates, list size bounds
    - Property test: `toCustomRequirements` is idempotent
    - _Requirements: 8.1 to 8.9, 8.18, 8.19, 20.5, Edge case 7_
  - [ ] 3.3 Implement `sourceKey` and step definitions
    - `sourceKey` for templates and for custom (hash of normalized fields)
    - `assessmentSteps.ts` and `generationSteps.ts` with ordered ids
    - Unit tests: stable key, key differs when any custom field differs, step order matches Requirements 5.2 and 9.2
    - _Requirements: 5.2, 9.2, 16.3_
  - [ ] 3.4 Implement architecture rules
    - `deriveTraits` (templates and custom keyword rules), `selectServices`, `buildConnections` with numbered order, `layoutDiagram` for `desktop` and `mobile` modes
    - Unit tests: required layers in all cases, Cognito and Bedrock conditional (including a custom case without either), RDS vs DynamoDB mapping per template and per domain, determinism, no throw for 8 templates and custom, layout has no overlapping nodes and a path for every connection
    - _Requirements: 11.1 to 11.7, 11.17, 20.10_
  - [ ] 3.5 Implement cost calculation
    - `calculateCostComparison` with integer cents, round once per line, totals as sum of rounded lines, difference, percent relative to the cheaper total, `cheaperRegion` null when equal
    - Unit tests: totals equal rows, non-negative, determinism, equal totals with injected pricing, zero totals, percent math
    - Property tests: total equals sum of rows, all values non-negative, same input gives same output
    - _Requirements: 12.1 to 12.5, 12.13 to 12.15, 12.17, 12.18, 20.11, 20.16, Edge case 14_
  - [ ] 3.6 Implement the HTML document builder
    - Blueprint types, `buildDocument`, static runtime script (dashboard, table, form, cards views), CSS, CSP meta, visible mock banner, `lang="es"`, viewport meta, escaped title
    - `buildCustomBlueprint` from custom requirements
    - Unit tests: doctype, lang, viewport, title contains escaped name, no `http:`, `https:`, `//`, `url(`, `import` or `fetch` references, at least 3 views, determinism, malicious inputs escaped, banner present
    - _Requirements: 10.4 to 10.9, 10.15 to 10.18, 20.9_
  - [ ] 3.7 Checkpoint: typecheck, lint, tests pass

- [ ] 4. Service infrastructure and mock data (depends on 2, parallel with 3)
  - [ ] 4.1 Implement mock infrastructure in `services/mock/infra`
    - `errors.ts` (typed `ServiceError` factory and guard), `delay.ts` (abortable `setTimeout`), `seededRandom.ts`, `failureInjector.ts` (`once` and `always`), `jobRunner.ts` (ordered steps, weights, at least two activity messages per step, resume from index, abort clears timers)
    - Unit tests with fake timers: step order, next step only after previous completes, percent monotonic, total duration within configured value, resume skips completed steps, abort leaves no timers (`vi.getTimerCount() === 0`), failure once then success
    - _Requirements: 5.2 to 5.8, 5.10, 5.12, 5.13, 9.2 to 9.13, 15.3 to 15.5, 15.9 to 15.11, 20.1_
  - [ ] 4.2 Create mock data modules in `mocks/data`
    - `legacyApplications.ts` (15 entries, all six stacks, all complexity and criticality values, one very long name and description)
    - `templates.ts` (8 templates with traits per design 11.2 and usage profiles)
    - `awsServiceCatalog.ts` (9 services with descriptions, categories, icon keys, contextual responsibility templates)
    - `pricing.ts` (illustrative prices, São Paulo above N. Virginia)
    - `activityMessages.ts` (per step, with `{name}` placeholder)
    - Acceptance: data typed, no React imports, covers every requirement in 4.1 and 7.1
    - _Requirements: 4.1 to 4.5, 7.1, 11.2, 15.8, 19.10_
  - [ ] 4.3 Create blueprint modules in `mocks/data/blueprints`
    - One module per template (8) with at least 3 views each, synthetic rows and relevant interactions
    - Acceptance: each blueprint builds a valid document through `buildDocument` and differs from the others
    - _Requirements: 10.3, 10.7, 10.8, 20.9_
  - [ ] 4.4 Checkpoint: typecheck, lint, tests pass

- [ ] 5. Mock service implementations (depends on 3 and 4)
  - [ ] 5.1 Implement `mockModernizationService`
    - `listLegacyApplications` with latency and failure support, `runAssessment` through `jobRunner` returning `AssessmentResult`
    - Unit tests: async, latency, success, failure, typed error, abort, assessment event order and messages that reference the application name
    - _Requirements: 5.11, 15.1 to 15.6, 20.1_
  - [ ] 5.2 Implement `mockApplicationGenerationService`
    - `listTemplates`, `runGeneration`, `generateApplication` (dynamic import of the generator), `generateArchitecture`
    - Unit tests: all 8 templates and custom succeed, determinism, failure targets `templates`, `generation`, `html`, `architecture`, abort
    - _Requirements: 9.9, 10.3, 10.15, 11.1, 11.7, 15.1, 15.5, 20.1, 20.9, 20.10_
  - [ ] 5.3 Implement `mockReportService` and `mockCostEstimationService`
    - Report id derived from assessment id and seed, engine label "Motor de evaluación simulado", injectable clock
    - Cost service calls the domain calculator with the architecture services and usage profile
    - Unit tests: metadata fields, determinism, cost totals consistency, failure and abort
    - _Requirements: 6.3, 12.1, 15.1, 20.1, 20.11_
  - [ ] 5.4 Implement `createMockServices` registry and demo config
    - `services/registry.ts` as the only importer of mock implementations
    - `app/demoConfig.ts` parsing `?fallo=evaluacion:5`, `?fallo=generacion:10`, `?velocidad=2` into `MockServiceConfig`, with ignored invalid values
    - Unit tests: defaults, overrides, invalid parameters ignored
    - _Requirements: 15.4, 15.7, 15.9_
  - [ ] 5.5 Add replaceability test
    - Render a minimal consumer with a stub `Services` object and verify it works without mock imports
    - _Requirements: 1.10, 1.11_
  - [ ] 5.6 Checkpoint: typecheck, lint, tests pass

- [ ] 6. State management (depends on 2 and 3)
  - [ ] 6.1 Implement `simulationReducer`
    - All actions and guards from design 4.3, stale `runId` ignored, invalid transition returns the same object, `RETRY` keeps completed steps
    - Unit tests: every valid and invalid transition, final-step failure and retry, cancel discards progress
    - Property tests: percent never decreases, at most one step in progress, steps before the current are completed, invalid or stale actions do not change state
    - _Requirements: 16.4, 16.5, 20.8, 20.16, Edge case 12_
  - [ ] 6.2 Implement `modernizationReducer` and `newAppReducer`
    - Filters, selection replacement and clearing of dependent results, source confirmation with clearing of artifacts when `sourceKey` changes, draft retained on mode change, async resource actions
    - Unit tests: selection retained when filters hide it, template selection keeps draft, source switch clears generated result, reset restores initial state
    - _Requirements: 4.14 to 4.18, 7.3 to 7.8, 8.16, 16.1, 16.3, Edge case 10_
  - [ ] 6.3 Implement `StudioStateProvider`, hooks and selectors
    - Separate state and dispatch contexts for each slice, `useModernizationState`, `useNewAppState`, `useActiveScenario` (from route handle), selectors from design 4.4
    - Unit tests for selectors, provider test that state survives re-render and that two providers are independent
    - _Requirements: 16.1, 16.2, 16.6 to 16.8_
  - [ ] 6.4 Checkpoint: typecheck, lint, tests pass

- [ ] 7. Application shell, routing and shared UI (depends on 2 and 6)
  - [ ] 7.1 Implement providers and hooks
    - `ServicesProvider`, `useServices`, `LiveAnnouncerProvider`, `useAnnounce`, `useAsyncResource` (loading, error, retry, abort on unmount, ignore `ABORTED`), `useBreakpoint`, `useReducedMotion`, `useDocumentTitle`, `useRouteFocus`
    - Unit tests: async resource lifecycle with fake timers, breakpoint switching with `matchMedia` stub, announcements reach the live region
    - _Requirements: 14.1, 17.1, 17.2, 17.5, 18.6, 18.7_
  - [ ] 7.2 Implement `AppShell`, `Header`, `MobileNav`, `Footer`, `SkipLink`, `WorkflowLayout`, `StepIndicator`
    - Landmarks, skip link, product name, inline nav from 1024 px and `Sheet` menu below, step indicator "Paso N de 3", dismissible redirect notice, 44 px touch targets
    - Component tests: menu opens and closes with keyboard, focus returns, `aria-current` on the current step, redirect notice rendered from router state
    - _Requirements: 3.1, 3.10, 13.7, 14.3, 14.9, 18.3, 18.4_
  - [ ] 7.3 Implement the data router, route table and guards
    - `routes.ts`, `router.tsx` with route `lazy`, `handle` titles, `WorkflowGuard`, `NotFoundPage`, `ErrorScreen` as `errorElement`
    - Redirects per design 3.1 with explanatory message
    - Tests: each route renders with valid state, guarded routes redirect to screen 0 with message, unknown route shows not-found link, thrown render error shows error screen with link
    - _Requirements: 2.5, 3.6 to 3.8, 5.14, 5.17, 6.9, 9.14, 9.17, 17.4, 19.5, Edge case 11_
  - [ ] 7.4 Implement `useWorkflowNavigation` and `useLeaveGuard`
    - `returnToSelector({ reset })` navigating with `state.reset`, `ConfirmDialog` through `useBlocker` while a simulation is running, selector page consumes the reset
    - Tests: confirm cancels the simulation, cancel keeps it, no confirm when idle or completed, reset applies only to the requested workflow
    - _Requirements: 3.2 to 3.5, 3.9, 17.6_
  - [ ] 7.5 Implement shared presentational components
    - `PageHeading`, `StatePanel` (loading, empty, error, success), skeleton variants, `ConfirmDialog`, `DisclaimerBanner`, `LabeledValue`, `TruncatedText`, `IconByKey`
    - Component tests: roles (`status`, `alert`), text accompanies every icon, long text wraps or truncates with full text available
    - _Requirements: 13.9, 17.1 to 17.3, 18.4, 19.10, Edge case 8_
  - [ ] 7.6 Checkpoint: typecheck, lint, tests pass, axe check on the shell

- [ ] 8. Scenario selector (depends on 7)
  - [ ] 8.1 Implement `ScenarioSelectorPage`
    - Two cards with title, description, Lucide icon, activation by pointer, touch and keyboard, reset of the selected workflow before navigating, consume `state.reset`
    - Tests: navigation to each first screen, keyboard activation, reset after return, StrictMode safe
    - _Requirements: 2.1 to 2.6, 3.2, 16.3_

- [ ] 9. Modernization-0: catalog (depends on 5, 7, 8)
  - [ ] 9.1 Implement `useLegacyCatalog`
    - Load through `useServices`, expose visible list, count, filters, clear, `selectedHidden`
    - Tests: loading, error and retry, filter combination through state, selection retained when hidden
    - _Requirements: 4.6 to 4.13, 4.17, 4.18_
  - [ ] 9.2 Implement catalog components
    - `CatalogToolbar` with search and count in a polite live region, `CatalogFilters` (inline from 768 px, `Sheet` with active count below), `LegacyAppCard` list below 1024 px, `LegacyAppTable` from 1024 px, selection as radio group, `SelectedAppSummary` with hidden notice, skeletons, empty and error panels
    - Component tests: card vs table by breakpoint, selection and change, hidden notice, empty state clear, error retry, keyboard use
    - _Requirements: 4.2 to 4.5, 4.9 to 4.15, 14.4, 14.5_
  - [ ] 9.3 Implement `LegacySelectionPage`
    - "Iniciar evaluación" disabled until selection, stores selection and navigates, double activation guarded
    - Tests: disabled and enabled states, navigation, selection replaced
    - _Requirements: 4.14 to 4.17, 17.6, Edge case 4_
  - [ ] 9.4 Checkpoint: typecheck, lint, tests pass, axe check

- [ ] 10. Modernization-1 and Modernization-2 (depends on 6, 7, 9)
  - [ ] 10.1 Implement `useSimulationRunner`
    - Idempotent start with `runId` ref, abort on unmount with `CANCEL`, retry from failed index, `justCompleted`, announcements, completion redirect timer (default 1500 ms, cleared on unmount)
    - Tests with fake timers: single run under StrictMode, abort leaves no timers, retry resumes without repeating steps, no rerun when arriving at a completed state, no auto-navigation in that case
    - _Requirements: 5.1, 5.7 to 5.9, 5.12, 5.13, 5.15, 17.6, Edge cases 4, 9, 12_
  - [ ] 10.2 Implement simulation components
    - `ProgressSummary` (progressbar roles), `ProgressTimeline` (icon plus text status, `aria-current`), `ActivityMessage`, `SimulationErrorPanel`, completion panel with "Continuar", sticky summary and auto-scroll to the current step on mobile, two columns on desktop, reduced-motion variants
    - Component tests: statuses by text, percent value, layout per breakpoint, reduced motion removes transitions, retry and back buttons
    - _Requirements: 5.3 to 5.6, 5.16, 9.3 to 9.6, 9.16, 14.6, 17.5_
  - [ ] 10.3 Implement `AssessmentPage`
    - Guard for selected application, start automatically, activity messages reference the application name, redirect to report when completed during this visit
    - Tests: 8 steps in order, messages change per step, auto-navigation within 2 s, failure and retry from the failed step, leaving cancels
    - _Requirements: 5.1 to 5.17, 20.6, 20.8_
  - [ ] 10.4 Implement `ReportPage` and report components
    - `ReportSummary`, `ReportMetadataList`, `ReportPlaceholder` with typed `ReportContentProps` and the single import point `reportContent.ts`, loading and error states, "Reiniciar" and "Volver al inicio"
    - Tests: all fields shown, local time format, placeholder clearly labeled, no generated report content, swap test with a different component implementing the props
    - _Requirements: 3.5, 6.1 to 6.10_
  - [ ] 10.5 Checkpoint: typecheck, lint, tests pass, axe check on screens 0 to 2

- [ ] 11. New App-0: source selection and custom form (depends on 5, 7, 8; parallel with 9 and 10)
  - [ ] 11.1 Implement `useTemplates` and template components
    - `TemplateGrid` and `TemplateCard` as a radio group with icons, skeleton, error and retry
    - Tests: 8 templates shown, selection marks and enables generation, retry
    - _Requirements: 7.1 to 7.3_
  - [ ] 11.2 Implement `useCustomRequirementsForm` and form components
    - `CustomRequirementsForm`, `ListField`, `CharCounter`, domain select with "Otro" free text, blur validation, submit validation with focus on the first invalid control, ARIA wiring, draft stored in workflow state
    - Component tests: every field error message, counters, add and remove rows with limits, duplicate rejection, whitespace-only, focus order, user text rendered as plain text
    - _Requirements: 8.1 to 8.20, 20.5_
  - [ ] 11.3 Implement `SourceSwitch` and `AppSourcePage`
    - Tabs for template and custom, only one source active, values retained when switching, "Generar" disabled until valid, `CONFIRM_SOURCE` then navigate, double activation guarded
    - Tests: switch retains custom values, single active source, disabled and enabled states, source change clears previous results
    - _Requirements: 7.4 to 7.8, 8.13, 8.14, 8.16, 17.6, Edge case 10_
  - [ ] 11.4 Checkpoint: typecheck, lint, tests pass, axe check

- [ ] 12. New App-1: generation simulation (depends on 10.1, 10.2 and 11)
  - [ ] 12.1 Implement `GenerationPage`
    - Guard for source, automatic start, messages reference the template or custom name, 10 steps, redirect to result when completed during this visit
    - Tests: 10 steps in order, messages change per step, auto-navigation within 2 s, failure of the final step retries only that step, leaving cancels, reload redirect
    - _Requirements: 9.1 to 9.17, 20.7, 20.8_
  - [ ] 12.2 Checkpoint: typecheck, lint, tests pass, axe check

- [ ] 13. New App-2: generated application (depends on 3.6, 5.2, 11)
  - [ ] 13.1 Implement `BlobUrlRegistry` and `useGeneratedAppLauncher`
    - Blob type `text/html;charset=utf-8`, one URL per application, `window.open` called synchronously, `opener` cleared, blocked fallback, `revokeAfter` default 30 s, revoke on html change and `pagehide`, lock against double activation, download helper
    - Tests with fake timers: Blob type, single open on double click, blocked path, revoke after delay, revoke after unmount still runs, download revokes its URL
    - _Requirements: 10.10 to 10.14, 20.14, Edge case 5_
  - [ ] 13.2 Implement `GeneratedAppPanel` and `AppPreview`
    - Name, source, description, views list, open and download controls, blocked alert, lazy sandboxed iframe preview (`sandbox="allow-scripts"`, `srcdoc`), loading and error with retry
    - Tests: loading, error and retry, open and download, blocked alert, preview sandbox attribute
    - _Requirements: 10.1 to 10.3, 10.13, 10.14, 10.19 to 10.21_
  - [ ] 13.3 Implement `ResultPage` data loading
    - Request application and architecture in parallel, cost after architecture, cache by `sourceKey` in workflow state, independent loading, error and retry per section, "Reiniciar"
    - Tests: caching on back and forward, independent retry, failure in one section leaves the other visible
    - _Requirements: 3.5, 10.19, 10.20, 17.1, 17.2_
  - [ ] 13.4 Checkpoint: typecheck, lint, tests pass

- [ ] 14. New App-2: architecture and costs (depends on 3.4, 3.5, 7, 13.3)
  - [ ] 14.1 Implement architecture components
    - `ArchitectureSection`, `ArchitectureDiagram` (SVG with `role="img"` and text description from ≥768 px, stacked layout below), `DiagramLegend` (line styles plus numbered badges, not color alone), `ServiceList`, `ConnectionList`, simulation disclaimer
    - Component tests: nodes and labels per template, text alternative, legend, connection list text, stacked mode on mobile, no external requests
    - _Requirements: 11.8 to 11.17, 14.8_
  - [ ] 14.2 Implement cost components
    - `CostComparisonSection`, `RegionNotice` (both disclaimers), `UsageProfileSummary`, `CostSummaryBanner` ("Más económica" text label or equal message), `CostTable` from 768 px with sticky service column, `CostCardList` below, USD in headers and values
    - Component tests: exact region labels, no Chile region label, both disclaimers, totals equal displayed rows, cheaper label, equal case with no highlight, difference in USD and percent, table vs cards by breakpoint
    - _Requirements: 12.2 to 12.12, 12.15 to 12.17, 14.7, 20.12_
  - [ ] 14.3 Checkpoint: typecheck, lint, tests pass, axe check on New App-2

- [ ] 15. Cross-cutting quality (depends on 8 to 14)
  - [ ] 15.1 Accessibility pass
    - Focus ring on every focusable element, focus on `h1` after route changes, distinct document titles, accessible names on icon-only controls, token contrast verification, `vitest-axe` on all screens in loaded, loading and error states
    - _Requirements: 13.8, 18.1 to 18.7, 20.15_
  - [ ] 15.2 Responsive pass
    - Verify 320 to 2560 px without horizontal overflow, landscape and portrait, 200 percent zoom reflow, long names and large lists
    - _Requirements: 14.1, 14.2, 14.9 to 14.12, 19.10_
  - [ ] 15.3 Performance pass
    - Confirm route chunks and a separate generator chunk, no third-party requests at runtime, first load of the selector within the target on throttled Fast 4G
    - _Requirements: 19.1, 19.2, 19.5, 19.6_
  - [ ] 15.4 Checkpoint: typecheck, lint, all unit and component tests pass

- [ ] 16. User journey and end-to-end tests (depends on 15)
  - [ ] 16.1 Integration journey J1: modernization happy path with fake timers
    - Selector → catalog search, filters, selection changes and hidden notice → assessment 8 steps → report → restart with reset verified
    - _Requirements: 20.2, 20.3, 20.4, 20.6_
  - [ ] 16.2 Integration journey J2: new application from a template
    - Selector → template selection → generation 10 steps → result with Blob open once, revoke after 30 s, architecture, cost, disclaimers → restart
    - _Requirements: 20.7, 20.11, 20.12, 20.14_
  - [ ] 16.3 Integration journey J3: new application from custom requirements
    - Empty submit shows errors and focus, malicious text entered, template and custom switching retains values, generated HTML escapes the text, Cognito and Bedrock included, source change clears the previous result
    - _Requirements: 8.20, 10.9, 10.17, 20.5, 20.7, 20.9, Edge cases 6, 10_
  - [ ] 16.4 Integration journey J4: failure and retry
    - Assessment step 5, generation final step, catalog, and New App-2 HTML failures, each with retry
    - _Requirements: 4.12, 4.13, 5.12, 5.13, 9.12, 9.13, 10.19, 20.8_
  - [ ] 16.5 Integration journey J5: navigation
    - Six routes with titles and focus, redirects on missing state, not-found, confirm on leave while running with no pending timers, back and forward without rerun, StrictMode single run
    - _Requirements: 3.3 to 3.9, 18.6, 18.7, 20.2, Edge cases 4, 9, 11_
  - [ ] 16.6 Playwright responsive and real-browser tests
    - Install Playwright and Chromium, viewports 320, 375, 768, 1024, 1440, 2560
    - Checks: no horizontal overflow on every screen, current step visible on mobile simulation screens, 44 px targets on mobile, diagram not clipped, cost table or cards, generated app opens in a real new tab and its navigation and search work
    - _Requirements: 14.2, 14.6, 14.9, 20.13, 20.14_
  - [ ]* 16.7 Add static guard tests
    - Boundary test (no component imports mocks), scan of `dist` for external URLs and secrets
    - _Requirements: 1.10, 19.6, 19.7_
  - [ ] 16.8 Checkpoint: all unit, integration and e2e suites pass

- [ ] 17. Release readiness (depends on 16)
  - [ ] 17.1 Run final quality gates
    - `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:e2e`, `npm run build`; fix any failure
    - _Requirements: 1.12, 19.8_
  - [ ] 17.2 Document hosting for AWS Amplify (documentation only)
    - README section: build command, output directory `dist`, single-page-app rewrite rule, optional security headers, how to use `?fallo=` and `?velocidad=` for demos
    - Do not deploy and do not change AWS resources. Ask for confirmation before any deployment
    - _Requirements: 19.4, 19.7_
  - [ ] 17.3 Final traceability check
    - Map each Requirement 20 criterion to a named test and confirm no gaps
    - _Requirements: 20.1 to 20.16, 21.4_

## Notes

- Phases 9 and 10 (Modernization) and 11 to 14 (New App) can run in parallel after Phase 8.
- Requirements are not changed by this plan. Ambiguities are documented in equirements.md and design.md.

## Decision impact

| If this changes | Tasks affected |
|-----------------|----------------|
| D1 service grouping | 2.2, 5.1 to 5.4 |
| D3 or D4 state and router | 6.x, 7.3, 7.4 |
| D5 artifacts timing | 5.2, 13.3, 12.1 |
| D6 diagram approach | 3.4, 14.1 |
| D8 cost model or price direction | 3.5, 4.2, 14.2 |
| D9 Blob strategy | 13.1, 13.2 |
| D10 failure injection | 5.4, 17.2 |
| D11 dependencies (Playwright, vitest-axe, fast-check) | 1.4, 16.6, property tests across 2 to 6 |
| D12 content lists | 4.2, 4.3, 11.2 |
| D13 auto-navigation | 10.1, 10.3, 12.1 |



