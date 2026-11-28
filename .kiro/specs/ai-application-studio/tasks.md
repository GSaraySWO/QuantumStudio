# Implementation Plan: Quantum Studio (v2, risk-minimized)

Baseline: `requirements.md` (approved) and `design.md` (decisions D1 to D15 assumed accepted). This plan changes no requirement and no architecture decision. Where the requirements conflict with each other or with the project guidelines, the assumption is listed under "Assumptions to confirm" and not applied silently.

The previous version is kept in `tasks.v1.backup.md`.

**Product decisions applied (supersede earlier assumptions):** the canonical product name is Quantum Studio and the npm package is `ai-application-studio`. Spanish is the canonical UI language. The scenario selector titles are the product names "Quantum App Modernization" and "Quantum Solution Development". The code uses a feature-based structure (`src/features/modernization` and `src/features/newapp`) with shared UI in `src/components`, as described in design section 2.

## Conventions

- Windows and PowerShell. Run commands with `;` or as separate calls.
- Each task lists: **Outcome** (what exists when it is done), **Acceptance** (how it is verified), **Req** (requirements covered) and **Depends** (tasks that must be complete first).
- A task is marked complete only after its acceptance checks pass.
- Every phase ends with a checkpoint: `npm run typecheck`, `npm run lint`, `npm test`. Phases that add UI also run the accessibility checks (`vitest-axe`) for the screens or components they add.
- Nothing in this plan deploys or changes AWS resources. Deployment requires separate confirmation.
- No task before Phase 1 is complete may create source files.
- Tasks marked `*` are optional and can be deferred without blocking the demo.

## Integration risk strategy

1. **Contracts first.** Types and service interfaces (Phase 2) are frozen before any consumer is written. A reusable contract test suite (2.7) runs against every service implementation.
2. **Independent modules.** HTML generation (Phase 6), architecture (Phase 7) and cost (Phase 8) are separate modules with no imports between them. Each is verified with its own tests and fixtures before any screen uses it.
3. **Shared pieces before features.** The design system (Phase 4), the simulation runtime (Phase 12) and the routing skeleton (Phase 11) exist before either workflow. The two workflows never import from each other.
4. **Vertical slice early.** Phase 11 wires the shell, router, guards and state with stub pages and proves navigation before real screens replace the stubs.
5. **Test at each seam.** Every feature group ends with an integration test and a real-browser responsive check, not only at the end.
6. **Final gate.** Phase 19 validates the production build, the built output and the full test matrix.

## Dependency overview

| Phase | Name | Depends on | Can run in parallel with |
|-------|------|------------|--------------------------|
| 1 | Bootstrap and project configuration | none | none |
| 2 | TypeScript types and service contracts | 1 | none |
| 3 | Shared utilities | 2 | none |
| 4 | Design system and reusable components | 1, 2, 3 | 5, 6, 7 (logic tasks), 8 (logic tasks) |
| 5 | Workflow domain logic | 2, 3 | 4, 6, 7, 8 |
| 6 | HTML generation module | 2, 3 | 4, 5, 7, 8 |
| 7 | AWS architecture module | 2, 3 (logic), 4 (UI) | 5, 6, 8 |
| 8 | Cost comparison module | 2, 3 (logic), 4 (UI) | 5, 6, 7 |
| 9 | Mock services | 2, 5, 6, 7, 8 | 10 |
| 10 | State management | 2, 5 | 9 |
| 11 | Routing, navigation and integration skeleton | 4, 9, 10 | none |
| 12 | Shared simulation runtime | 4, 9, 10, 11 | none |
| 13 | Scenario selector | 11 | 12 |
| 14 | Modernization feature group | 5, 9, 10, 11, 12, 13 | 15 |
| 15 | New Application feature group | 5, 6, 7, 8, 9, 10, 11, 12, 13 | 14 |
| 16 | Cross-cutting validation | 14, 15 | none |
| 17 | Integration journeys | 16 | none |
| 18 | Real-browser end-to-end and responsive validation | 17 | none |
| 19 | Production build validation and release readiness | 18 | none |

Rules: Phases 14 and 15 do not import from each other. Both import only from Phases 4, 11 and 12 for shared pieces. Phases 6, 7 and 8 do not import from each other.

## Tasks

### Phase 1. Bootstrap and project configuration

- [x] 1.1 Scaffold the Vite, React and TypeScript project in the workspace root
  - Outcome: runnable empty app with scripts `dev`, `build`, `preview`, `typecheck`, `lint`, `test`, `test:watch`, `test:e2e`.
  - Acceptance: `npm run typecheck` and `npm run build` pass on the empty app. `.gitignore` excludes `node_modules`, `dist`, `.env*` and test reports.
  - Req: 1.1, 1.6, 1.12, 19.4, 19.7, 19.8
  - Depends: none
- [x] 1.2 Configure TypeScript and the path alias
  - Outcome: `strict` and `noUncheckedIndexedAccess` enabled, alias `@/*` to `src/*` in TypeScript and Vite, `<html lang="es">`.
  - Acceptance: an import through the alias compiles in typecheck, build and tests. Introducing a deliberate type error fails typecheck.
  - Req: 1.12, 19.9 (assumption A1)
  - Depends: 1.1
- [x] 1.3 Configure Tailwind CSS and design tokens
  - Outcome: Tailwind, PostCSS and `tailwindcss-animate` installed. CSS variables for color, radius, shadow, spacing and type scale in `src/styles/globals.css` per design 13.4, mapped in the Tailwind config. System font stack, no webfont.
  - Acceptance: a sample element renders each token. The focus ring is visible. The build output references no external font, CDN or analytics URL.
  - Req: 1.2, 13.1 to 13.6, 18.2, 19.6
  - Depends: 1.2
- [x] 1.4 Initialize shadcn/ui and install the base components
  - Outcome: `components.json` and the base components listed in design 13.5. A component is installed because a design component needs it. Using every installed component is not required.
  - Acceptance: components compile and are imported only through `components/ui`. Each installed component is listed in design 13.5. A component is tested when a design component built on it reaches its own task (Phase 4 onward). No component outside design 13.5 is installed.
  - Req: 1.3, 1.4
  - Depends: 1.3
- [x] 1.5 Configure ESLint with dependency boundaries
  - Outcome: `typescript-eslint`, `react-hooks` and `jsx-a11y` rules. `no-restricted-imports` blocks `pages`, `features`, `components`, `layouts`, `hooks` and `state` from importing `@/mocks/**` and `@/services/mock/**`. `features/modernization` and `features/newapp` cannot import each other. `components` cannot import `features`. `domain/html`, `domain/architecture` and `domain/cost` cannot import each other or React. `pages`, `features`, `components` and `layouts` cannot statically import `@/domain/html/generateApplicationHtml` (dynamic `import()` only). `any` is forbidden unless a justified disable comment exists.
  - Acceptance: lint passes on the project. A scratch file with each forbidden import fails lint and is then removed.
  - Req: 1.7, 1.10, 19.8
  - Depends: 1.2
- [x] 1.6 Configure Vitest, Testing Library and test libraries
  - Outcome: jsdom environment, `src/test/setup.ts` with jest-dom, `matchMedia` stub, `URL.createObjectURL` and `revokeObjectURL` mocks. `fast-check` and `vitest-axe` installed. Helper `renderWithProviders` placeholder.
  - Acceptance: a smoke test renders a component, runs an axe check and a property test, and passes. Fake timers work in a sample test.
  - Req: 15.11, 20.15, 20.16
  - Depends: 1.2
- [x] 1.7 Configure Playwright for real-browser tests
  - Outcome: Playwright with Chromium, Firefox and WebKit projects, viewport presets for 320, 375, 768, 1024, 1440 and 2560 px, `webServer` pointing to the Vite preview build.
  - Acceptance: a smoke test opens `/` at 375 px and 1440 px and passes. Browsers install without changing global machine settings.
  - Req: 14.2, 19.3, 20.13
  - Depends: 1.1
- [x] 1.8 Create the folder skeleton from design section 2
  - Outcome: empty folders with `index.ts` barrels where the design lists them.
  - Acceptance: structure matches design section 2. Typecheck and lint pass.
  - Req: 1.7
  - Depends: 1.5
- [x] 1.9 Checkpoint: typecheck, lint, test, build and e2e smoke pass

### Phase 2. TypeScript types and service contracts

Rule: after this phase the types and interfaces change only through a documented change that lists every affected task.

- [x] 2.1 Define shared types in `src/types`
  - Outcome: `StepStatus`, `StepProgress`, `ServiceError`, `ServiceErrorCode`, `ScenarioId`, string-literal unions for enumerated values.
  - Acceptance: compiles in strict mode. No `any`. Enumerations are literal unions, not free strings.
  - Req: 1.8, 22.1, 22.3
  - Depends: 1.9
- [x] 2.2 Define Modernization types
  - Outcome: `LegacyApplication`, `CatalogFilters`, `AssessmentStepId`, `AssessmentStep`, `AssessmentProgress`, `AssessmentRequest`, `AssessmentResult`, `ReportMetadata`, complexity and criticality unions (Low, Medium, High, Very High; Low, Medium, High, Mission Critical), technology identifiers for the six stacks.
  - Acceptance: field shapes match design 6.2. A type-level test (`expectTypeOf`) asserts the unions.
  - Req: 4.1 to 4.5, 5.2, 6.1, 6.3, 22.1, 22.4
  - Depends: 2.1
- [x] 2.3 Define New Application types
  - Outcome: `TemplateId` (8 templates), `ApplicationTemplate`, `BusinessDomainId` (including `other`), `CustomRequirementsDraft`, `CustomRequirements`, `ApplicationSource`, `GenerationStepId`, `GenerationStep`, `GenerationProgress`, `GenerationRequest`, `GenerationResult`, `GeneratedApplication`.
  - Acceptance: matches design 6.4. Type-level tests assert the 8 template ids and the draft versus validated distinction.
  - Req: 7.1, 8.1, 9.2, 22.1, 22.4
  - Depends: 2.1
- [x] 2.4 Define architecture and cost types
  - Outcome: `AwsServiceId` (the 9 services), `AwsServiceDescriptor`, `ArchitectureService`, `ArchitectureConnection`, `ArchitectureDefinition`, `DiagramLayout`, `UsageProfile`, `RegionId`, `RegionDescriptor`, `CostRow`, `RegionCostEstimate`, `CostCalculationMetadata`, `CostComparison`. Money fields are integer cents.
  - Acceptance: matches design 6.5 and 6.6. `cheaperRegion` allows `null` for equal totals.
  - Req: 11.2, 12.1, 12.14, 22.1, 22.4
  - Depends: 2.1
- [x] 2.5 Define workflow and state types
  - Outcome: `SimulationState`, `AsyncResource`, `ModernizationState`, `NewAppState`, `WorkflowState`, reducer action unions.
  - Acceptance: matches design 4.2 and 6.7. Actions are discriminated unions with exhaustive handling checked by `assertNever` in later tasks.
  - Req: 16.1, 22.1
  - Depends: 2.2, 2.3, 2.4
- [x] 2.6 Define service contracts in `src/services/contracts`
  - Outcome: `RequestOptions` (with `AbortSignal`), `JobCallbacks`, `StepEvent`, `LegacyCatalogApi`, `AssessmentApi`, `ModernizationService`, `TemplateCatalogApi`, `GenerationJobApi`, `HtmlGenerationApi`, `ArchitectureGenerationApi`, `ApplicationGenerationService`, `ReportService`, `CostEstimationService`, `Services`, `MockServiceConfig`, `FailureRule`. Every method returns a `Promise` and documents its typed error.
  - Acceptance: contracts import nothing from `services/mock`, `mocks` or React. The seven mock service capabilities in Req 15.1 each map to a contract method.
  - Req: 1.9, 1.10, 15.1, 15.2, 15.5, 15.6, 15.10, 22.2
  - Depends: 2.2, 2.3, 2.4
- [x] 2.7 Create the reusable contract test suite
  - Outcome: `src/test/contracts/*.contract.ts` functions that accept any implementation of a service interface and assert: returns a Promise, honors latency, resolves typed data, supports configured failure, returns typed errors with `code` and `message`, honors `AbortSignal`, leaves no timers after abort.
  - Acceptance: the suite compiles against the interfaces. It is run against a trivial in-test stub to prove it can fail and pass. Mock implementations will reuse it in 9.8.
  - Req: 1.11, 15.2 to 15.6, 15.10, 20.1
  - Depends: 2.6
- [x] 2.8 Create `content/es.ts` with all Spanish copy
  - Outcome: typed constant for scenario titles and descriptions, step labels for the 8 and 10 steps, status labels, complexity, criticality, technology and domain labels, error messages, region labels, both disclaimers (exact wording from design 12.3), route titles, accessibility labels.
  - Acceptance: strongly typed. No user-visible string is declared in a component. A test asserts the exact region labels and that no label calls sa-east-1 a Chile region.
  - Req: 2.1, 5.2, 9.2, 12.6 to 12.10, 19.9 (assumption A1), project rule: UI in Spanish
  - Depends: 2.2, 2.3, 2.4
- [x] 2.9 Checkpoint: typecheck, lint, tests pass. Freeze types and contracts.

### Phase 3. Shared utilities

- [x] 3.1 Implement `cn`, `assertNever`, `slugify`
  - Outcome: small pure helpers in `src/utils`.
  - Acceptance: unit tests cover accents, spaces, empty input, and exhaustive-check failure at runtime.
  - Req: 1.7
  - Depends: 2.9
- [x] 3.2 Implement formatters
  - Outcome: `formatUsd` (integer cents to a two-decimal value with thousands separators, with the `USD` code available), `formatPercent`, `formatDateTime` (local time, unambiguous date, time zone name), `formatDuration`.
  - Acceptance: unit tests for 0, 1, 99, 100, 123456789 cents, negative guard, time zone name present, date is unambiguous (month as text).
  - Req: 6.10, 12.11, 12.12, 12.17
  - Depends: 3.1
- [x] 3.3 Implement `escapeHtml` and `serializeJsonForScript`
  - Outcome: pure functions in `domain/html`.
  - Acceptance: unit tests for `<script>`, quotes, ampersand, backtick, `</script>`, U+2028, U+2029. Property test: escaped output has no raw `<`, `"`, `'`, and serialized JSON never contains `</script`.
  - Req: 8.20, 10.17, 20.9, 20.16, Edge case 6
  - Depends: 3.1
- [x] 3.4 Checkpoint: typecheck, lint, tests pass

### Phase 4. Design system and reusable components

All items in this phase are presentational and receive data through typed props. None calls a service. Screens in Phases 13 to 15 may only use what exists here or in Phase 12.

- [x] 4.1 Verify design tokens and contrast
  - Outcome: unit test that reads the token values and computes contrast ratios for text on each surface, accent on surface and focus ring on surface.
  - Acceptance: normal text at least 4.5:1, large text and UI components at least 3:1. Failing token pairs are corrected in `globals.css`.
  - Req: 13.1 to 13.5, 13.8, 18.5
  - Depends: 1.3
- [x] 4.2 Build layout primitives
  - Outcome: `PageContainer`, `Section`, `Card` variants (rounded, subtle shadow), `PageHeading` (renders the `h1`, receives focus on route change), `LabeledValue`, `TruncatedText` (wrap or truncate with full text in an accessible form), `IconByKey` (Lucide map).
  - Acceptance: component tests for heading hierarchy, long text without overflow in a 320 px container, text accompanies every icon, icon-only usage requires an accessible name (type-enforced).
  - Req: 13.4, 13.6, 14.1, 18.3, 18.4, 19.10, Edge case 8
  - Depends: 1.4, 2.9
- [x] 4.3 Build feedback components
  - Outcome: `StatePanel` (loading, empty, error, success variants), skeleton variants (list, card, table, form, simulation), `DisclaimerBanner`, `ConfirmDialog`.
  - Acceptance: roles `status` and `alert` used correctly, retry control exposed on error, dialog traps and returns focus, Escape closes, axe clean.
  - Req: 13.9, 17.1 to 17.3, 18.1, 18.2
  - Depends: 4.2
- [x] 4.4 Build form primitives
  - Outcome: `Field` (label, hint, error with `aria-describedby`, `aria-invalid`, `aria-required`), `CharCounter`, `TextInput`, `TextArea`, `SelectField` wrappers over shadcn.
  - Acceptance: component tests for label association, error association, counter text announced politely, required marker, axe clean.
  - Req: 8.15, 8.17, 18.1, 18.4
  - Depends: 4.2
- [x] 4.5 Implement shared hooks and providers
  - Outcome: `ServicesProvider` and `useServices`, `LiveAnnouncerProvider` and `useAnnounce`, `useAsyncResource` (loading, error, retry, abort on unmount, ignores `ABORTED`), `useBreakpoint`, `useReducedMotion`, `useDocumentTitle`, `useRouteFocus`.
  - Acceptance: unit tests with fake timers for the async resource lifecycle (success, error, retry, unmount abort), breakpoint switching with a `matchMedia` stub (320, 768, 1024), reduced-motion flag, announcements reach the live region, a missing provider throws a clear error.
  - Req: 1.10, 14.1, 17.1, 17.2, 17.5, 18.6, 18.7
  - Depends: 2.9, 4.2
- [x] 4.6 Build presentational simulation components
  - Outcome: `ProgressSummary` (progressbar role, 0 to 100), `ProgressTimeline` (status shown by icon and text, `aria-current` on the active step), `ActivityMessage` (polite live region), `SimulationErrorPanel` (retry and back controls), `CompletionPanel` (continue control), reduced-motion variants. They take `SimulationState` and labels as props and know nothing about assessment or generation.
  - Acceptance: component tests for 8 and 10 step lists, each of the four statuses by text, percent value, failed state with controls, reduced motion removes transitions, current step stays visible in a scrolling container, axe clean. The same components render both step sets without change.
  - Req: 5.3 to 5.6, 5.12, 5.16, 9.3 to 9.6, 9.12, 9.16, 14.6, 17.5
  - Depends: 4.3, 4.5
- [x] 4.7 Build the application shell
  - Outcome: `AppShell`, `Header` (product name, navigation control), `MobileNav` (`Sheet` below 1024 px), `Footer`, `SkipLink`, `WorkflowLayout`, `StepIndicator` ("Paso N de 3"), dismissible redirect notice, landmarks, 44 px touch targets on mobile.
  - Acceptance: component tests for menu open and close by keyboard, focus return, `aria-current` on the current step, single `main`, skip link works, redirect notice shown from props, inline navigation from 1024 px and menu below it. axe clean.
  - Req: 3.1, 3.10, 13.7, 14.3, 14.9, 18.3
  - Depends: 4.3, 4.5
- [x] 4.8 Validate the design system at three viewports
  - Outcome: component tests for shell, state panels, form primitives and simulation components at Mobile (375), Tablet (768) and Desktop (1280) using the breakpoint stub.
  - Acceptance: the correct variant renders per viewport. A Playwright check is deferred to Phase 11 once real routes exist.
  - Req: 14.1, 14.3, 14.9, 20.13
  - Depends: 4.6, 4.7
- [x] 4.9 Checkpoint: typecheck, lint, tests, axe checks pass

### Phase 5. Workflow domain logic

Pure functions only. No React, no services.

- [x] 5.1 Implement `filterLegacyApplications`
  - Outcome: trims and lowercases the search, matches with `includes` (no `RegExp`) on name, description and technology label, combines with technology, complexity and criticality filters using AND.
  - Acceptance: unit tests for each filter alone, combined, whitespace-only search (returns all), regex metacharacters matched literally, clear, empty result. Property tests: result is a subset of the input, idempotent, clearing filters returns the original list.
  - Req: 4.6 to 4.8, 4.10, 20.4, 20.16, Edge cases 1, 2
  - Depends: 2.9
- [x] 5.2 Implement custom requirements rules and validation
  - Outcome: `customRequirementsRules.ts` as the single source of limits. `validateCustomRequirements` returns field and item errors. `toCustomRequirements` trims and drops empty items.
  - Acceptance: unit tests at min minus 1, min, max and max plus 1 for: name 3 to 60, description 20 to 500, domain "other" 3 to 50, objectives list 1 to 5 with items 5 to 120, features list 1 to 10 with items 3 to 80, user types list 1 to 6 with items 3 to 40. Also whitespace-only as empty, case-insensitive duplicates (`es` locale), list size bounds. Property test: `toCustomRequirements` is idempotent.
  - Req: 8.1 to 8.9, 8.18, 8.19, 20.5, 20.16, Edge case 7
  - Depends: 2.9
- [x] 5.3 Implement `sourceKey`
  - Outcome: stable key for a template and for custom requirements (hash of normalized fields).
  - Acceptance: unit tests: same input same key, any changed custom field changes the key, key is independent of surrounding whitespace.
  - Req: 16.3, Edge case 10
  - Depends: 2.9
- [x] 5.4 Implement step definitions
  - Outcome: `assessmentSteps.ts` (8 steps) and `generationSteps.ts` (10 steps) with ordered ids and weights.
  - Acceptance: unit tests assert the exact order and count from Req 5.2 and 9.2 and that ids match the Spanish labels in `content/es.ts`.
  - Req: 5.2, 9.2
  - Depends: 2.8
- [x] 5.5 Checkpoint: typecheck, lint, tests pass

### Phase 6. HTML generation module (independent)

Scope: `src/domain/html` and `src/mocks/data/blueprints`. It depends only on types and `escapeHtml`. It has its own test suite and a Node-side entry point so it can be tested without React, services or routes.

- [x] 6.1 Implement the document builder skeleton
  - Outcome: `buildDocument(blueprint)` producing doctype, `lang="es"`, charset and viewport meta, CSP meta that blocks network access, escaped `<title>` containing the application name, visible banner "mock generated for demonstration with synthetic data" (Spanish text from content), empty body regions for the views.
  - Acceptance: unit tests for doctype, `lang`, viewport meta, title contains the escaped name, banner present, valid HTML5 structure (parsed with the DOM parser in jsdom: one `html`, `head`, `body`).
  - Req: 10.4, 10.16, 10.18
  - Depends: 3.3, 2.9
- [x] 6.2 Implement the static CSS and runtime script
  - Outcome: embedded responsive CSS (mobile first, breakpoints 768 and 1024) and a static runtime script supporting view navigation, search, filter, sort and form submission on embedded data. The script contains no user text and no inline event handlers built from user data.
  - Acceptance: unit tests assert no `http:`, `https:`, protocol-relative `//`, `url(`, `@import`, `fetch`, `XMLHttpRequest`, `WebSocket`, `<link>`, `<img src>` or `<script src>` in the output. CSS contains mobile and desktop rules.
  - Req: 10.4 to 10.6, 10.8, 10.17
  - Depends: 6.1
- [x] 6.3 Implement data embedding and the custom blueprint builder
  - Outcome: blueprint embedding through `serializeJsonForScript`, `buildCustomBlueprint(requirements)` using application name, domain, key features and user types in content and navigation.
  - Acceptance: unit tests for malicious values (script tags, quotes, ampersands, `</script>`, U+2028) in every custom field: output contains no executable injected markup. Custom name, domain, features and user types appear in the navigation and content.
  - Req: 8.20, 10.9, 10.17, 20.9, Edge case 6
  - Depends: 6.2
- [x] 6.4 Create blueprints for CRM, Inventory Management, Employee Management and Expense Management
  - Outcome: four blueprint data modules in `mocks/data/blueprints`, each with at least 3 views, synthetic rows and a relevant interaction.
  - Acceptance: each builds a valid document through `buildDocument`, differs from the others, has at least 3 views, and has at least one of search, filter, sort or form submit bound to its data.
  - Req: 10.3, 10.7, 10.8, 20.9
  - Depends: 6.2
- [x] 6.5 Create blueprints for Sales Dashboard, Document Management, Project Management and Customer Service Portal
  - Outcome: four more blueprint modules with the same minimums.
  - Acceptance: same as 6.4. Together with 6.4 all 8 templates are covered by a test that iterates `TemplateId` and fails if one is missing.
  - Req: 10.3, 10.7, 10.8, 20.9
  - Depends: 6.2
- [x] 6.6 Write the module test suite
  - Outcome: one suite for the HTML module covering all 8 templates and custom requirements.
  - Acceptance: tests assert document validity, self-containment, determinism (same input gives byte-identical output), escaping, content differences across the 8 templates and custom, a visible mock label, and at least 3 views. Behavior tests load each output in an isolated jsdom window with scripts enabled and check view navigation and one search or filter. Property tests: determinism and no raw injected markup for arbitrary strings.
  - Req: 10.3 to 10.9, 10.15 to 10.18, 20.9, 20.16
  - Depends: 6.3, 6.4, 6.5
- [x] 6.7 Expose the lazy entry point
  - Outcome: `generateApplicationHtml(source)` exported from a single module that is only loaded by dynamic `import()`.
  - Acceptance: unit test of the entry point for template and custom sources. The module is not statically imported by any file in `pages`, `components` or `layouts` (lint rule). The separate chunk is verified in 19.3.
  - Req: 10.3, 19.5, R3
  - Depends: 6.6
- [x] 6.8 Checkpoint: typecheck, lint, tests pass. The HTML module is complete and frozen.

### Phase 7. AWS architecture module (logic and visualization, independent)

Scope: `src/domain/architecture` and `src/features/newapp/architecture` UI. The logic is tested without React. The visualization is tested with fixtures and does not call services.

- [x] 7.1 Create the AWS service catalog data
  - Outcome: `mocks/data/awsServiceCatalog.ts` for the 9 services with name, category, icon key, description and a contextual responsibility template.
  - Acceptance: typed, no React import, all 9 services present with distinct icon keys.
  - Req: 11.2, 11.11, 15.8
  - Depends: 2.9
- [x] 7.2 Implement `deriveTraits` and `selectServices`
  - Outcome: documented template to traits mapping (data store type, sign-in or roles, AI features) and keyword rules for custom requirements. Service selection from the 9 services.
  - Acceptance: unit tests: every architecture has a delivery and hosting layer, a compute or API layer, and a data layer. Cognito only when sign-in or roles are required. Bedrock only when AI features exist, including a custom case with neither. RDS for relational and DynamoDB for key-value or document, per the documented mapping, tested per template and per domain.
  - Req: 11.1 to 11.6, 20.10
  - Depends: 7.1
- [x] 7.3 Implement `buildConnections`
  - Outcome: directed, labeled and numbered connections between the selected services.
  - Acceptance: unit tests: every connection references existing nodes, every node is connected, labels are non-empty, order numbers are unique, output is deterministic.
  - Req: 11.7, 11.9, 11.12
  - Depends: 7.2
- [x] 7.4 Implement `layoutDiagram`
  - Outcome: coordinates for `desktop` and `mobile` modes.
  - Acceptance: unit tests: no overlapping nodes, a path for every connection, mobile mode stacks vertically within a 320 px width, deterministic.
  - Req: 11.13, 11.15
  - Depends: 7.3
- [x] 7.5 Write the logic test suite
  - Outcome: one suite covering the 8 templates and custom requirements.
  - Acceptance: required layers, conditional services, determinism, no exception for any input, plus a property test for determinism and layer presence on randomly generated custom requirements.
  - Req: 11.1 to 11.7, 11.17, 20.10, 20.16
  - Depends: 7.2, 7.3, 7.4
- [x] 7.6 Build `ArchitectureDiagram` (SVG)
  - Outcome: SVG diagram with node name, Lucide icon, directed and labeled connections, `role="img"` with a text alternative, no external resources. Stacked layout on mobile.
  - Acceptance: component tests with fixtures for each template: node names and connection labels present, accessible text alternative lists services and relationships, stacked mode below 768 px, no `<image href>` or network access, content not clipped (viewBox contains all nodes).
  - Req: 11.8, 11.9, 11.13 to 11.15, 14.8
  - Depends: 7.4, 4.5
- [x] 7.7 Build `DiagramLegend`, `ServiceList`, `ConnectionList` and `ArchitectureSection`
  - Outcome: legend using line styles and numbered badges (not color alone), service list with the responsibility of each service, text list of connections, and the simulation disclaimer. `ArchitectureSection` takes an `ArchitectureDefinition` and loading and error props.
  - Acceptance: component tests: distinguishable without color (line style and numbers present in DOM), connection list equals diagram connections, responsibilities shown, disclaimer says proposal from a simulation and not a validated design, loading and error with retry, axe clean.
  - Req: 11.10 to 11.12, 11.16, 17.1, 17.2
  - Depends: 7.6, 4.3
- [x] 7.8 Checkpoint: typecheck, lint, tests pass. The architecture module is complete and frozen.

### Phase 8. Cost comparison module (logic and UI, independent)

Scope: `src/domain/cost` and `src/features/newapp/cost` UI. The logic is tested without React. The UI is tested with fixtures.

- [x] 8.1 Create pricing and usage profile data
  - Outcome: `mocks/data/pricing.ts` with illustrative prices per service and region, and a default `UsageProfile` per template.
  - Acceptance: typed, no React import, prices are non-negative integers (cents), every `AwsServiceId` has a price in both regions. Price direction follows decision D8 (see assumption A5).
  - Req: 12.1, 12.15, 15.8, R6
  - Depends: 2.9
- [x] 8.2 Implement `calculateCostComparison`
  - Outcome: pure function using integer cents, rounding once per line, totals equal to the sum of the rounded lines, absolute difference, percent difference relative to the cheaper total, `cheaperRegion` null when totals are equal.
  - Acceptance: unit tests: totals equal the sum of rows, non-negative values, determinism, equal totals with injected pricing, zero totals (no division by zero), percent math, estimates vary with selected services and usage profile.
  - Req: 12.1 to 12.5, 12.13 to 12.15, 12.17, 12.18, 20.11, Edge cases 13, 14
  - Depends: 8.1, 3.2
- [x] 8.3 Write the logic test suite
  - Outcome: one suite for the cost module.
  - Acceptance: property tests: total equals sum of rows, every value non-negative, same input same output, any usage profile in range gives a valid result.
  - Req: 20.11, 20.16
  - Depends: 8.2
- [x] 8.4 Build `RegionNotice`, `UsageProfileSummary` and `CostSummaryBanner`
  - Outcome: both disclaimers (no AWS region in Chile and São Paulo shown as an alternative; prices are illustrative mock estimates in USD, not official), assumed usage profile, summary banner with a "Más económica" text label or an equal-cost message.
  - Acceptance: component tests: exact region labels from `content/es.ts`, no element labels any region as a Chile region, both disclaimers visible, label present in addition to color, equal case highlights neither region, difference shown as USD amount and percent.
  - Req: 12.4 to 12.10, 12.15, 12.17, 20.12
  - Depends: 8.2, 4.3
- [x] 8.5 Build `CostTable` and `CostCardList`
  - Outcome: table from 768 px with a sticky service column, card list below 768 px. Values formatted with two decimals, thousands separators and the `USD` code in the column header or beside the value.
  - Acceptance: component tests: per-service cost for both regions and difference, displayed total equals the sum of displayed rows, table versus cards by breakpoint, service name always visible, axe clean.
  - Req: 12.2, 12.3, 12.11, 12.12, 12.14, 12.16, 14.7
  - Depends: 8.2, 4.5
- [x] 8.6 Build `CostComparisonSection`
  - Outcome: composes the notice, usage profile, summary and table or cards. Takes a `CostComparison` plus loading and error props.
  - Acceptance: component tests with fixtures: loading skeleton, error with retry, success. Wording check per design 12.4 runs against the rendered text.
  - Req: 12.1 to 12.18, 17.1, 17.2
  - Depends: 8.4, 8.5
- [x] 8.7 Checkpoint: typecheck, lint, tests pass. The cost module is complete and frozen.

### Phase 9. Mock services

- [x] 9.1 Implement mock infrastructure
  - Outcome: `errors.ts` (typed `ServiceError` factory and guard), `delay.ts` (abortable timer), `seededRandom.ts`, `failureInjector.ts` (`once` and `always`).
  - Acceptance: unit tests with fake timers: delay resolves after the configured time, abort rejects with `ABORTED` and clears the timer, same seed same sequence, `once` fails once then succeeds.
  - Req: 15.3 to 15.5, 15.9, 15.10, 15.11
  - Depends: 2.9
- [x] 9.2 Implement `jobRunner`
  - Outcome: ordered steps with weights, at least two activity messages per step, resume from a given index, configurable total duration, abort clears all timers.
  - Acceptance: unit tests with fake timers: step order, next step starts only after the previous completes, percent never decreases, total duration within the configured value (defaults 20 to 40 s assessment, 25 to 50 s generation), resume skips completed steps, abort leaves `vi.getTimerCount() === 0`, failure on the last step then resume repeats only that step.
  - Req: 5.2 to 5.8, 5.10, 5.12, 5.13, 9.2 to 9.13, 15.3 to 15.5, 15.9, 15.11, Edge case 12
  - Depends: 9.1, 5.4
- [x] 9.3 Create mock data
  - Outcome: `legacyApplications.ts` (15 entries covering all six stacks and all complexity and criticality values, plus one very long name and description), `templates.ts` (8 templates with name, description, icon key and usage profile reference), `activityMessages.ts` (per step, `{name}` placeholder, at least two variants).
  - Acceptance: data typed, no React imports. A test asserts coverage of the 6 stacks, 4 complexity values, 4 criticality values, 8 templates and 2 messages per step.
  - Req: 4.1 to 4.5, 5.5, 5.6, 7.1, 7.2, 9.5, 9.6, 15.8, 19.10
  - Depends: 2.9
- [x] 9.4 Implement `mockModernizationService`
  - Outcome: `listLegacyApplications` with latency and failure support, `runAssessment` through `jobRunner` returning an `AssessmentResult`.
  - Acceptance: unit tests for success, failure, typed error, abort, step event order, and messages referencing the application name. Passes the contract suite.
  - Req: 4.11 to 4.13, 5.11, 15.1 to 15.6, 20.1
  - Depends: 9.2, 9.3, 2.7
- [x] 9.5 Implement `mockApplicationGenerationService`
  - Outcome: `listTemplates`, `runGeneration` through `jobRunner`, `generateApplication` (dynamic import of the HTML module), `generateArchitecture` (calls the architecture domain).
  - Acceptance: unit tests: all 8 templates and custom succeed, determinism, failure targets `templates`, `generation`, `html` and `architecture` work independently, abort. Passes the contract suite.
  - Req: 9.9, 10.3, 10.15, 10.19, 11.1, 11.7, 15.1, 15.5, 20.1, 20.9, 20.10
  - Depends: 9.2, 9.3, 6.7, 7.5, 2.7
- [x] 9.6 Implement `mockReportService` and `mockCostEstimationService`
  - Outcome: report metadata (identifier derived from assessment id and seed, generation timestamp from an injectable clock, duration, application name, engine label "Motor de evaluación simulado"). Cost service calls `calculateCostComparison` with the architecture services and usage profile.
  - Acceptance: unit tests for metadata fields, determinism with a fixed clock, cost totals equal the sum of rows, failure and abort. Passes the contract suite.
  - Req: 6.3, 6.7, 12.1, 15.1, 20.1, 20.11
  - Depends: 8.7, 9.1, 2.7
- [x] 9.7 Implement the service registry and demo configuration
  - Outcome: `services/registry.ts` as the only importer of mock implementations. `app/demoConfig.ts` parsing `?fallo=evaluacion:5`, `?fallo=generacion:10`, `?velocidad=2` into `MockServiceConfig`. Invalid values are ignored.
  - Acceptance: unit tests for defaults, overrides, invalid parameters ignored. Lint confirms no other module imports mock implementations.
  - Req: 15.4, 15.7, 15.9
  - Depends: 9.4, 9.5, 9.6
- [x] 9.8 Run the contract suite against all mock services and add the replaceability test
  - Outcome: one test file running `src/test/contracts` against every mock. A minimal consumer rendered with a stub `Services` object.
  - Acceptance: all contract tests pass for the seven capabilities in Req 15.1. The consumer works with the stub and without importing any mock module.
  - Req: 1.10, 1.11, 15.1, 15.6, 20.1
  - Depends: 9.7, 4.5
- [x] 9.9 Checkpoint: typecheck, lint, tests pass

### Phase 10. State management

- [x] 10.1 Implement `simulationReducer`
  - Outcome: pure reducer with the actions and guards from design 4.3, ignoring stale `runId`, returning the same object on invalid transitions, `RETRY` keeps completed steps.
  - Acceptance: unit tests for every valid and invalid transition, failure on the final step and retry, cancel discards progress. Property tests: percent never decreases, at most one step in progress, steps before the current are completed, invalid or stale actions do not change state.
  - Req: 16.4, 16.5, 20.16, Edge case 12
  - Depends: 2.5, 5.4
- [x] 10.2 Implement `modernizationReducer`
  - Outcome: filters, selection replacement and clearing of dependent results, async resource actions, reset.
  - Acceptance: unit tests: selection retained when filters hide it, new selection replaces the old one and clears assessment results, reset restores initial state.
  - Req: 4.14 to 4.18, 16.1, 16.3
  - Depends: 10.1
- [x] 10.3 Implement `newAppReducer`
  - Outcome: source mode, template selection, custom draft, source confirmation that clears artifacts when `sourceKey` changes, result caches, reset.
  - Acceptance: unit tests: template selection keeps the custom draft, draft retained on mode change, only one source active, source change clears the generated result, same source keeps the cache, reset restores initial state. Property test: reducer never produces two active sources.
  - Req: 7.4, 7.7, 7.8, 8.16, 16.1, 16.3, 20.16, Edge case 10
  - Depends: 10.1, 5.3
- [x] 10.4 Implement `StudioStateProvider`, hooks and selectors
  - Outcome: separate state and dispatch contexts per slice, `useModernizationState`, `useNewAppState`, `useActiveScenario`, selectors from design 4.4. State is in memory only.
  - Acceptance: unit tests for selectors. Provider tests: state survives re-render, two providers are independent (second tab semantics), nothing is written to `localStorage`, `sessionStorage` or cookies (spy assertion).
  - Req: 16.1, 16.2, 16.6 to 16.8
  - Depends: 10.2, 10.3
- [x] 10.5 Checkpoint: typecheck, lint, tests pass

### Phase 11. Routing, navigation and integration skeleton

Goal: prove that shell, router, guards, state and services work together using stub pages, before any real screen exists.

- [x] 11.1 Implement the route table and lazy routes
  - Outcome: `routes.ts` and `router.tsx` (data router) with `lazy` loading per route, `handle` titles, six workflow routes plus `/`, stub page components.
  - Acceptance: each of the 8 routes (including not found) renders its stub with its own document title. Route chunks are separate in a test build.
  - Req: 2.5, 3.6, 18.7, 19.5
  - Depends: 4.7, 10.4
- [x] 11.2 Implement `WorkflowGuard`, `NotFoundPage` and `ErrorScreen`
  - Outcome: guards redirecting to the previous valid screen with an explanatory message, not-found with a link to the selector, `errorElement` with a link to the selector.
  - Acceptance: tests: Modernization-1 and Modernization-2 without state redirect to Modernization-0, New App-1 and New App-2 redirect to New App-0, a message is shown, unknown route shows a link to `/`, a thrown render error shows the error screen with a link.
  - Req: 3.7, 3.8, 5.14, 5.17, 6.9, 9.14, 9.17, 17.4, Edge case 11
  - Depends: 11.1
- [x] 11.3 Implement `useWorkflowNavigation` and `useLeaveGuard`
  - Outcome: `returnToSelector({ reset })` navigating with reset state, `ConfirmDialog` through `useBlocker` while a simulation is running, selector consumes the reset.
  - Acceptance: tests: confirm cancels the simulation and navigates, cancel keeps it running, no confirmation when idle or completed, reset applies only to the requested workflow, browser back and forward render the screen consistent with state.
  - Req: 3.1 to 3.5, 3.9, 17.6
  - Depends: 11.2
- [x] 11.4 Wire providers and the app entry
  - Outcome: `main.tsx` composes `ServicesProvider` (registry and demo config), state provider, live announcer and router. StrictMode enabled.
  - Acceptance: app boots, navigating through all stub routes works, StrictMode does not duplicate state initialization.
  - Req: 1.5, 1.10, 15.7
  - Depends: 11.3, 9.7
- [x] 11.5 Integration test of the skeleton
  - Outcome: router test that walks the six stub routes with seeded state, guard redirects, return to selector with reset, back and forward.
  - Acceptance: all pass without any real screen implemented.
  - Req: 3.1 to 3.9, 20.2
  - Depends: 11.4
- [x] 11.6 Real-browser check of the shell
  - Outcome: Playwright test of shell and stub routes at 320, 375, 768, 1024, 1440 px.
  - Acceptance: no horizontal overflow at any width, menu control visible below 1024 px, inline navigation from 1024 px, focus on the `h1` after each route change.
  - Req: 14.2, 14.3, 18.6, 20.13
  - Depends: 11.4, 1.7
- [x] 11.7 Checkpoint: typecheck, lint, tests, e2e shell check pass. The routing skeleton is frozen.

### Phase 12. Shared simulation runtime

Used by both workflows. It is implemented and tested once, with a fake job, before either workflow uses it.

- [x] 12.1 Implement `useSimulationRunner`
  - Outcome: idempotent start guarded by a `runId` ref, abort on unmount with `CANCEL`, retry from the failed index, `justCompleted` flag, announcements through the live region, completion redirect timer (default 1500 ms, always under 2 s, cleared on unmount).
  - Acceptance: tests with fake timers and a fake `StepEvent` source: single run under StrictMode, rapid repeated start triggers one run, abort leaves no timers, retry resumes without repeating completed steps, arriving at an already completed state does not rerun or auto-navigate, final-step failure retries only that step.
  - Req: 5.1, 5.7 to 5.9, 5.12, 5.13, 5.15, 9.1, 9.7, 9.8, 9.10, 9.12, 9.13, 9.15, 17.5, 17.6, Edge cases 4, 9, 12
  - Depends: 4.6, 9.2, 10.1, 11.3
- [x] 12.2 Implement `SimulationScreen`
  - Outcome: layout composing the Phase 4.6 components for a given step list: sticky summary and auto-scroll to the current step on mobile, two columns on desktop, completion panel with a continue control, error panel with retry and back.
  - Acceptance: component tests: correct statuses by text, layout changes by breakpoint, current step visible on mobile (scroll into view called), reduced motion removes transitions, retry and back controls call handlers, completion announced.
  - Req: 5.3 to 5.6, 5.16, 9.3 to 9.6, 9.16, 14.6, 17.5
  - Depends: 12.1
- [x] 12.3 Checkpoint: typecheck, lint, tests, axe checks pass. The simulation runtime is frozen.

### Phase 13. Scenario selector

- [x] 13.1 Implement `ScenarioSelectorPage`
  - Outcome: two cards (Quantum App Modernization, Quantum Solution Development) with title, description and Lucide icon, activated by pointer, touch or keyboard, resetting the selected workflow before navigating, consuming `state.reset`.
  - Acceptance: tests: navigation to Modernization-0 and New App-0, keyboard activation (Enter and Space), reset after returning, StrictMode safe, distinct document title, focus on `h1`, axe clean.
  - Req: 2.1 to 2.6, 3.2, 16.3, 18.6
  - Depends: 11.7
- [x] 13.2 Real-browser check of the selector
  - Outcome: Playwright test at 320 to 2560 px.
  - Acceptance: no horizontal overflow, cards stack on mobile and sit side by side on desktop, first render under 3 s with Fast 4G throttling in Chromium.
  - Req: 14.2, 19.1
  - Depends: 13.1
- [x] 13.3 Checkpoint: typecheck, lint, tests pass

### Phase 14. Modernization feature group

Folders: `src/features/modernization/{pages,components,hooks}`. No import from `features/newapp`.

- [x] 14.1 Implement `useLegacyCatalog`
  - Outcome: loads through `useServices`, exposes visible list, count, filters, clear, selection and `selectedHidden`.
  - Acceptance: tests: loading, error and retry, combined filters through state, selection retained when hidden, selection replaced on change.
  - Req: 4.6 to 4.13, 4.17, 4.18
  - Depends: 5.1, 10.2, 4.5
- [x] 14.2 Implement catalog presentation components
  - Outcome: `CatalogToolbar` (search, count in a polite live region), `CatalogFilters` (inline from 768 px, `Sheet` with an active-filter count below), `LegacyAppCard` list below 1024 px, `LegacyAppTable` from 1024 px, selection as a radio group, `SelectedAppSummary` with the hidden notice, skeletons, empty and error panels.
  - Acceptance: component tests: all 7 fields shown, card versus table by breakpoint, selection and change, hidden notice, empty state with clear control, error with retry, long names wrap with full text available, keyboard operation, axe clean.
  - Req: 4.2 to 4.5, 4.8 to 4.15, 14.4, 14.5, 19.10, Edge case 8
  - Depends: 14.1, 4.3
- [x] 14.3 Implement `LegacySelectionPage` (Modernization-0)
  - Outcome: "Iniciar evaluación" disabled until a selection exists, stores the selection and navigates to Modernization-1, double activation guarded.
  - Acceptance: tests: disabled and enabled states, navigation, selection stored, rapid double click navigates once, step indicator shows 1 de 3, return-to-start control present.
  - Req: 3.1, 3.10, 4.14 to 4.17, 17.6, Edge case 4
  - Depends: 14.2, 11.7
- [x] 14.4 Implement `AssessmentPage` (Modernization-1)
  - Outcome: guard for the selected application, automatic start, activity messages referencing the application name, automatic navigation to the report when completed during this visit, failure panel with retry and back.
  - Acceptance: tests with fake timers: 8 steps in order, message changes at least once per step, navigation within 2 s of completion, failure at step 5 then retry from step 5, leaving cancels with no pending timers, reload redirects to Modernization-0, step indicator shows 2 de 3.
  - Req: 3.3, 3.4, 5.1 to 5.17, 20.6, 20.8
  - Depends: 12.3, 14.3, 9.4
- [x] 14.5 Implement report components
  - Outcome: `ReportSummary`, `ReportMetadataList`, `ReportPlaceholder` with a typed `ReportContentProps` contract and a single import point `reportContent.ts`.
  - Acceptance: component tests: application fields shown (name, description, technology, version, age, complexity, criticality), status "Completado", metadata fields shown, local time with an unambiguous format, placeholder clearly labeled as placeholder, no generated report content, a swap test with a different component implementing the same props proves no other file changes.
  - Req: 6.1 to 6.7, 6.10
  - Depends: 4.2, 3.2
- [x] 14.6 Implement `ReportPage` (Modernization-2)
  - Outcome: loads report metadata, shows loading, error with retry and success states, "Reiniciar" and "Volver al inicio" controls.
  - Acceptance: tests: guard redirects without a completed result, restart clears state and navigates to `/`, error retry works, step indicator shows 3 de 3.
  - Req: 3.1, 3.5, 3.10, 6.1 to 6.10, 17.1 to 17.3
  - Depends: 14.5, 14.4, 9.6
- [x] 14.7 Modernization group integration test
  - Outcome: one test from the selector through Modernization-2 inside the real router.
  - Acceptance: fake timers, search and filter, selection change, hidden notice, 8 steps, report fields, restart resets state. Passes without any New App code loaded.
  - Req: 20.2, 20.3, 20.4, 20.6
  - Depends: 14.6
- [x] 14.8 Real-browser responsive check of the group
  - Outcome: Playwright tests at 375, 768 and 1280 px for Modernization-0, -1 and -2.
  - Acceptance: cards on mobile and table on desktop, filter sheet usable on mobile, current step visible without manual scrolling on mobile, 44 px touch targets, no horizontal overflow.
  - Req: 14.2, 14.4 to 14.6, 14.9, 14.10, 20.13
  - Depends: 14.7
- [x] 14.9 Checkpoint: typecheck, lint, tests, axe checks pass

### Phase 15. New Application feature group

Folders: `src/features/newapp/{pages,components,hooks,architecture,cost}`. No import from `features/modernization`.

- [x] 15.1 Implement template selection
  - Outcome: `useTemplates`, `TemplateGrid` and `TemplateCard` as a radio group with icon, name and description, skeleton, error with retry.
  - Acceptance: component tests: 8 templates shown with name, description and icon, selection marks one card, retry works, keyboard selection, axe clean.
  - Req: 7.1 to 7.3, 17.1, 17.2
  - Depends: 9.5, 4.3
- [x] 15.2 Implement `useCustomRequirementsForm`
  - Outcome: form state and validation using Phase 5.2 rules, blur validation, submit validation, focus request for the first invalid field, draft stored in workflow state.
  - Acceptance: hook tests: blur sets the field error, submit sets all errors and reports the first invalid field, valid state enables submission, draft retained across source mode changes, values trimmed on submit.
  - Req: 8.11 to 8.14, 8.16, 8.18
  - Depends: 5.2, 10.3
- [x] 15.3 Implement custom form components
  - Outcome: `CustomRequirementsForm`, `ListField` (add and remove items with limits), domain select with "Otro" free text, `CharCounter` usage, ARIA wiring.
  - Acceptance: component tests: each field error message, counters on fields with a maximum, add and remove rows respecting min and max, duplicate rejection, whitespace-only rejected, focus moves to the first invalid control on submit, errors linked by `aria-describedby`, user text displayed as plain text (script string shows literally), axe clean.
  - Req: 8.1 to 8.20, 20.5
  - Depends: 15.2, 4.4
- [x] 15.4 Implement `SourceSwitch` and `AppSourcePage` (New App-0)
  - Outcome: tabs for template and custom, only one source active, values retained when switching, "Generar aplicación" disabled until a template is selected or the form is valid, source confirmed in state, navigation to New App-1, double activation guarded.
  - Acceptance: tests: switching retains custom values, only one source active, disabled and enabled states, selecting a template deactivates the form but keeps its values, changing the source clears the previous generated result, rapid double click navigates once, step indicator shows 1 de 3, return-to-start control present.
  - Req: 3.1, 3.10, 7.3 to 7.8, 8.13, 8.14, 8.16, 17.6, Edge cases 4, 10
  - Depends: 15.1, 15.3, 11.7
- [x] 15.5 Implement `GenerationPage` (New App-1)
  - Outcome: guard for the chosen source, automatic start, activity messages referencing the template or custom name, 10 steps, automatic navigation to the result when completed during this visit, failure panel with retry and back.
  - Acceptance: tests with fake timers: 10 steps in order, message changes per step, navigation within 2 s, failure on the last step retries only that step, leaving cancels with no timers, reload redirects to New App-0, step indicator shows 2 de 3.
  - Req: 3.3, 3.4, 9.1 to 9.17, 20.7, 20.8, Edge case 12
  - Depends: 12.3, 15.4
- [x] 15.6 Implement `BlobUrlRegistry` and `useGeneratedAppLauncher`
  - Outcome: Blob with type `text/html;charset=utf-8`, one URL per application, `window.open` called synchronously in the click handler, `opener` cleared, blocked-popup fallback, `revokeAfter` default 30 s, revoke on html change, `pagehide` and unmount, lock against double activation, download helper.
  - Acceptance: tests with fake timers: Blob MIME type starts with `text/html`, one open and one Blob URL on double click, blocked path returns a blocked state, revoke after the delay, revoke still runs after unmount, download revokes its own URL, `noopener` and `noreferrer` semantics verified.
  - Req: 10.10 to 10.14, 20.14, Edge case 5
  - Depends: 2.9, 4.5
- [x] 15.7 Implement `GeneratedAppPanel` and `AppPreview`
  - Outcome: application name, source (template or custom), short description, list of views, open and download controls, blocked-popup alert with download alternative, lazy preview in an `iframe` with `sandbox="allow-scripts"` and `srcdoc`, loading and error with retry.
  - Acceptance: component tests: loading while the HTML is generated, error with retry, open and download call the launcher, blocked alert appears with download, sandbox attribute present and without `allow-same-origin`, preview loads only when visible.
  - Req: 10.1 to 10.3, 10.13, 10.14, 10.19 to 10.21
  - Depends: 15.6, 6.7
- [x] 15.8 Implement `ResultPage` (New App-2)
  - Outcome: requests the application and the architecture in parallel and the cost after the architecture, caches by `sourceKey`, independent loading, error and retry per section, composes `GeneratedAppPanel`, `ArchitectureSection` and `CostComparisonSection`, "Reiniciar" control.
  - Acceptance: tests: both sections titled "Aplicación generada" and "Arquitectura AWS propuesta", cache reused on back and forward, independent retry, a failure in one section leaves the others visible, restart clears state and navigates to `/`, guard redirects without a source, step indicator shows 3 de 3.
  - Req: 3.1, 3.5, 3.10, 10.1, 10.19, 10.20, 11.17, 17.1 to 17.3
  - Depends: 15.7, 7.8, 8.7, 15.5, 9.5, 9.6
- [x] 15.9 New App group integration test
  - Outcome: tests from the selector through New App-2 for a template and for custom requirements.
  - Acceptance: fake timers, 10 steps, Blob created once with `text/html`, opened once, revoked after 30 s, architecture and costs displayed, disclaimers visible, custom requirements with malicious text are escaped in the Studio and in the generated HTML, Cognito and Bedrock included when applicable, restart resets. Passes without any Modernization code loaded.
  - Req: 20.7, 20.9, 20.11, 20.12, 20.14
  - Depends: 15.8
- [x] 15.10 Real-browser responsive check of the group
  - Outcome: Playwright tests at 375, 768 and 1280 px for New App-0, -1 and -2.
  - Acceptance: no horizontal overflow, architecture diagram not clipped (stacked or scrollable on mobile), cost table or cards by width with the service name visible, form usable at 320 px and at 200 percent zoom, generated application opens in a real new tab and its navigation and search work.
  - Req: 14.2, 14.7 to 14.10, 14.12, 20.13, 20.14
  - Depends: 15.9
- [x] 15.11 Checkpoint: typecheck, lint, tests, axe checks pass

### Phase 16. Cross-cutting validation

- [x] 16.1 Accessibility pass
  - Outcome: `vitest-axe` run on all screens in loaded, loading, empty and error states. Manual keyboard review checklist from design 13.7.
  - Acceptance: zero axe violations, focus ring on every focusable element, focus moves to the `h1` on each route change, distinct document titles, accessible names on icon-only controls, contrast test (4.1) still passes.
  - Req: 13.8, 18.1 to 18.7, 20.15
  - Depends: 14.9, 15.11
- [x] 16.2 Responsive pass
  - Outcome: Playwright matrix at 320, 375, 768, 1024, 1440 and 2560 px, portrait and landscape, 200 percent zoom, long names and large lists.
  - Acceptance: no horizontal overflow on any screen, no clipped content, primary actions reachable without horizontal scrolling, touch targets at least 44 by 44 px below 768 px.
  - Req: 14.1, 14.2, 14.9 to 14.12, 19.10, 20.13
  - Depends: 16.1
- [x] 16.3 Performance pass
  - Outcome: measurements on throttled Fast 4G and interaction timing.
  - Acceptance: Scenario selector visible within 3 s, interactions without service calls respond within 100 ms (measured in Playwright for filter typing and tab switching), no runtime request to any third-party host.
  - Req: 19.1, 19.2, 19.6
  - Depends: 16.1
- [x] 16.4 Browser compatibility smoke
  - Outcome: Playwright runs the core journeys on Chromium, Firefox and WebKit, plus mobile emulation for iOS Safari and Android Chrome.
  - Acceptance: selector, Modernization journey and New App journey pass on all engines. Known limits for real devices are documented in the README.
  - Req: 19.3
  - Depends: 16.2
- [x] 16.5 Security and secrets scan
  - Outcome: scripted check of source and `dist` for secrets, external URLs and credentials.
  - Acceptance: no match for AWS key patterns, `.env` content or external hosts (except the documented SVG namespace string). The generated HTML sample passes the self-containment checks.
  - Req: 19.6, 19.7, 10.5
  - Depends: 16.1
- [x] 16.6 Checkpoint: all unit, component and accessibility checks pass

### Phase 17. Integration journeys

All journeys run in the real router with the real mock services and fake timers.

- [x] 17.1 J1: Modernization happy path
  - Outcome: selector, catalog search, filters, selection change and hidden notice, assessment, report, restart.
  - Acceptance: assertions at each screen, state reset verified after restart.
  - Req: 20.2, 20.3, 20.4, 20.6
  - Depends: 16.6
- [x] 17.2 J2: New application from a template
  - Outcome: selector, template, generation, result with Blob lifecycle, architecture, cost, disclaimers, restart.
  - Acceptance: Blob open once and revoked after 30 s, no region labeled as Chile, both disclaimers visible, the cheaper region has a text label.
  - Req: 20.7, 20.11, 20.12, 20.14
  - Depends: 16.6
- [x] 17.3 J3: New application from custom requirements
  - Outcome: empty submit, errors and focus, malicious text, template and custom switching, generated HTML escaping, conditional services, source change.
  - Acceptance: errors and focus match Req 8.12, values retained, generated HTML contains no executable injected markup, the previous result is cleared after a source change.
  - Req: 8.12, 8.20, 10.9, 10.17, 20.5, 20.7, 20.9, Edge cases 6, 10
  - Depends: 16.6
- [x] 17.4 J4: Failure and retry
  - Outcome: failures in the catalog, assessment step 5, generation final step, HTML generation, architecture and cost, each with retry.
  - Acceptance: each failure shows a human-readable message and a retry control, retry resumes from the failed step without repeating completed ones, unaffected sections stay visible.
  - Req: 4.12, 4.13, 5.12, 5.13, 9.12, 9.13, 10.19, 17.2, 20.8
  - Depends: 16.6
- [x] 17.5 J5: Navigation
  - Outcome: six routes with titles and focus, redirects on missing state, not-found, confirmation when leaving a running simulation, back and forward, StrictMode single run, second tab independence.
  - Acceptance: no pending timers after leaving, completed simulation is not rerun on back navigation, state of two separate app instances is independent.
  - Req: 3.3 to 3.9, 16.8, 18.6, 18.7, 20.2, Edge cases 4, 9, 11
  - Depends: 16.6
- [x] 17.6 Checkpoint: all integration journeys pass

### Phase 18. Real-browser end-to-end and responsive validation

- [x] 18.1 E2E: Modernization journey in a real browser
  - Outcome: Playwright journey using the demo speed parameter (`?velocidad=`) to shorten the simulation.
  - Acceptance: passes on Chromium at 375 and 1280 px.
  - Req: 20.6, 20.13
  - Depends: 17.6
- [x] 18.2 E2E: New application journey in a real browser
  - Outcome: template and custom journeys including the real new tab.
  - Acceptance: a new tab opens with the generated application, its view navigation and search work, the tab has no access to the Studio window, download produces an HTML file.
  - Req: 10.10, 10.11, 10.14, 20.7, 20.14
  - Depends: 17.6
- [x] 18.3 E2E: Responsive matrix of key components
  - Outcome: assertions per viewport for navigation, catalog layout, progress layout, architecture diagram and cost table.
  - Acceptance: Mobile, Tablet and Desktop each show the expected variant, as listed in Req 20.13.
  - Req: 14.3 to 14.8, 20.13
  - Depends: 17.6
- [x] 18.4 E2E: Failure injection through the URL
  - Outcome: `?fallo=` scenarios in the browser.
  - Acceptance: failure and retry work in both simulations and for the HTML section.
  - Req: 5.12, 9.12, 15.4, 20.8
  - Depends: 17.6
- [x] 18.5 Checkpoint: e2e suite passes on Chromium, and the cross-browser smoke (16.4) still passes

### Phase 19. Production build validation and release readiness

- [x] 19.1 Run the final quality gates
  - Outcome: `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:e2e`, `npm run build` executed in order from a clean install (`npm ci`).
  - Acceptance: zero type errors, zero lint errors, all tests pass, build succeeds.
  - Req: 1.12, 19.8
  - Depends: 18.5
- [x] 19.2 Validate the production build output
  - Outcome: `npm run preview` serves `dist`. Script inspects `dist`.
  - Acceptance: the app works from the production build for every route with a fallback to `index.html` for client routes, no external URLs or secrets in `dist`, no source maps with secrets, no `console.error` during the journeys.
  - Req: 19.4, 19.6, 19.7
  - Depends: 19.1
- [x] 19.3 Validate code splitting and bundle size
  - Outcome: report of chunks from the build.
  - Acceptance: separate chunks per route and a separate chunk for the HTML generator and its blueprints. The initial load chunk does not contain the generator. Size budget recorded in the README.
  - Req: 19.1, 19.5, R3
  - Depends: 19.1
- [x] 19.4 Run the e2e suite against the production build
  - Outcome: Playwright against `vite preview`, not the dev server.
  - Acceptance: all journeys and the responsive matrix pass against the production build.
  - Req: 19.4, 20.13
  - Depends: 19.2
- [x] 19.5 Document AWS Amplify hosting (documentation only)
  - Outcome: README section: install and build commands, output directory `dist`, single-page-app rewrite rule to `/index.html`, optional security headers, use of `?fallo=` and `?velocidad=`, browser support notes.
  - Acceptance: documentation reviewed. No deployment performed and no AWS resource changed. Any deployment needs separate confirmation.
  - Req: 19.4, 19.7
  - Depends: 19.2
- [x] 19.6 Final traceability check
  - Outcome: table mapping each Req 20 criterion and each Edge case to a named test file.
  - Acceptance: no requirement or edge case without a test or a documented manual check. Result recorded in the README or in this file.
  - Req: 20.1 to 20.16, 21.4
  - Depends: 19.1

### Implementation notes for Phases 10 to 19

Recorded when the phases were completed. They explain how some acceptance checks were met and list the deviations.

- **Fake timers (14.4, 15.5, 17.x).** `src/app/simulation.fakeTimers.test.tsx` drives the assessment and generation pages with Vitest fake timers and the default durations. It checks the step order, the 20 to 40 s and 25 to 50 s ranges, navigation within 2 s and cancellation on leave. The full router journeys (`*.journey.test.tsx`) use real timers with short configured durations (`src/test/fastServices.ts`). The lazy `import()` route loading does not resolve under a fake clock in jsdom. Timer leaks in the runner are checked with fake timers in `src/hooks/useSimulationRunner.test.tsx`.
- **Leaving a running simulation (17.5).** After the leave confirmation, the job's `AbortSignal` is aborted and the job emits no further events. jsdom keeps one internal focus-rendering timer of its own, so that test asserts at most 1 pending timer instead of 0. The runner unit test asserts 0 timers.
- **Report placeholder swap point (14.5).** `features/modernization/components/reportContent.ts` is the single import point. The design text mentioned `components/modernization/`. It lives under `features/` to respect the feature-folder rule.
- **Additions to support the screens.** `RESET` actions on both workflow reducers, used by the selector reset and by restart. A `?fallo=` syntax for whole-service failures (`html`, `arquitectura`, `costos`, `catalogo`, `plantillas`, `informe`), needed for 18.4. A `templateDescriptions` module so the 8 blueprints load only with the HTML generator chunk (19.3).
- **Custom form submit button.** In custom mode, "Generar aplicación" uses `aria-disabled` instead of `disabled` while the form is invalid, so activating it shows every error and moves focus to the first invalid field (Req 8.12). In template mode it stays `disabled` until a template is selected (Req 7.3).
- **19.1 clean install.** `npm ci` and the gates ran in order in a clean copy of the working tree, without `node_modules`, `dist` or `.git`. This left the dev servers that run from the working tree untouched. Results: typecheck 0 errors, lint 0 errors, 1018 unit tests passed (4 build-output checks skipped before the build, then passed after it), 106 e2e tests passed (2 Chromium-only throttling checks skipped on other engines), build succeeded, security scan clean.
- **19.6 traceability.** The table is in `README.md` ("Requirements 20 and edge cases: test traceability").
## Enhancement: Theme and Multilingual Support (Phases 20 to 30)

Baseline: `requirements.md` Requirements 23 to 29 (and the Requirement 5, 6, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20 and 22 criteria they modify) and `design.md` sections 0.1 and 18 to 24 (decisions D16 to D26). Phases 1 to 19 are complete and are not reopened. Every task below starts unchecked and is marked complete only after its acceptance checks pass.

This section adds work only. It changes no approved requirement, no architecture decision and no route path. Where a task changes a contract that a completed task introduced (for example `ServiceError.message`, `content/es.ts`, `utils/format.ts`, the "nothing is written to `localStorage`" assertion), the affected tests are updated to the new contract as Req 29.7 requires, and every behavioral assertion is kept. Completed tasks and their `[x]` status stay untouched. The change is recorded in the new task that makes it.

### Enhancement conventions

- Same task format as above (**Outcome**, **Acceptance**, **Req**, **Depends**), plus **Files** (expected files or modules, from `design.md` section 2 and the current `src/` tree) and **Design** (sections). "Tests" are part of **Acceptance**.
- One task is one focused Kiro execution that can be reviewed before the next starts. Implementation and verification are separate tasks where that helps review.
- **Quality gates.** Every phase ends with a checkpoint that runs `npm run typecheck`, `npm run lint` and the relevant Vitest files. A phase that changes application integration (22, 24, 25, 26, 27, 28, 29, 30) also runs `npm run build`. A phase with user-visible behavior also runs the relevant Playwright specs. Phases 22 onward run the full `npm test`, because contracts change across modules.
- **Seed rule for non-Spanish dictionaries.** Compile-time parity (design 19.3) forces `en` and `pt-BR` to contain every `es` key. A task that adds `es` keys therefore adds the same keys to `en` and `pt-BR`, seeded with the `es` text. Phase 25 replaces every seeded value. The "untranslated report" test (25.9) fails while any seeded value remains outside an explicit allow-list (brand names, technical names).
- **No hardcoded copy.** A task that adds UI text adds dictionary keys for it. Tasks never add Spanish literals to `services/`, `domain/`, `mocks/` or components.
- Nothing in this section deploys or changes AWS resources.

### Dependency overview (Phases 20 to 30)

| Phase | Name | Depends on | Can run in parallel with |
|-------|------|------------|--------------------------|
| 20 | Preference infrastructure and providers | 19 | none |
| 21 | Localization core and typed dictionaries | 20 | none |
| 22 | Structured messages and service/domain refactoring | 21 | 23 (after 21) |
| 23 | Locale-aware formatting | 21 (core), 22 (cost and report descriptors, task 23.3 only) | 22 (tasks 23.1, 23.2) |
| 24 | Spanish UI migration to dictionaries | 22, 23 | none |
| 25 | English and Brazilian Portuguese translations | 22, 24 | 27 (token tasks 27.1 to 27.2) |
| 26 | Language selector and persistence | 24, 25 | 27 |
| 27 | Dark theme tokens and component adaptation | 20, 24 | 25, 26 |
| 28 | Theme selector and initialization | 26, 27 | none |
| 29 | Generated HTML localization | 21, 22, 23, 26 | 27, 28 (after 26) |
| 30 | Accessibility, regression and final validation | 25, 26, 28, 29 | none |

Recommended order for a single developer: 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30. Parallel work is optional. Tasks inside a phase run in the listed order unless their **Depends** line says otherwise.

**Deviations from the suggested structure (and why).**
1. Suggested Phase 24 ("Complete English and Brazilian Portuguese translations") is split into **Phase 24** (migrate every Studio screen to `useT` with Spanish only) and **Phase 25** (translate). Translating before the components read from dictionaries would translate text nobody displays, and Phase 24 can be verified against the unchanged Spanish e2e suite alone.
2. The locale type, the locale registry and the `LocaleProvider` state, `lang` and persistence are in **Phase 20**, not 21, because the preferences store validates locale values. The translator, `useT` and the dictionaries start in Phase 21.
3. **Generated HTML localization** is Phase 29 (after the language selector), because the Generation_Locale is captured from the Active_Locale that the selector changes. The dependency on Phases 21 to 23 is for the translator core, descriptors and formatters.
4. Dark tokens (27) come before the theme selector (28), so the selector is never exposed over a half-styled Dark theme. `initializePreferences()` and the pre-paint script are built in Phase 20 (single implementation) and verified in Phase 28.
5. Dictionary files are populated by the task that migrates their consumer (22.x for `errors`, `workflow`, `activity`, `architecture`, `cost`; 24.x for `shell`, `common`, `scenarios`, `modernization`, `newapp`, `a11y`). Phase 21 builds the structure with a minimal seed, so no Spanish text exists in two places.

### Pending decisions: how this plan keeps them isolated

None of these is turned into a requirement. Each is implemented only as the safe default of `design.md` section 0.1 behind one isolation point, and a task states the dependency.

| ID | Pending decision | Isolation in this plan | Tasks |
|----|------------------|------------------------|-------|
| A17 | `es` and `pt-BR` wording of "regional alternative for Chile" and the disclaimers | Only dictionary keys `cost.regionalAlternative` and `cost.notice.*`. Tests import the keys, never literals. Wording is marked provisional until decided. | 22.7, 25.2, 25.4, 25.9, 30.10 |
| A18 | Thousands separator for four-digit numbers | One constant `FOUR_DIGIT_GROUPING` and one parameterized expected-value table. No component, dictionary or other test depends on it. | 23.1, 23.5 |
| A20 | Preference sync across tabs | `PreferencesStore.subscribe` exists and is a no-op. A test proves a `storage` event changes nothing. No adapter is built. | 20.3, 28.5 |
| A21 | Regenerate in another language | No control, no extra action. `generationLocale` has one writer. | 29.1, 29.8 |
| A22 | Catalog search language | `CatalogSearchStrategy` with the default "Active_Locale text" strategy. `filterLegacyApplications` is unchanged. | 24.4 |
| A24 | Scenario titles translatable or not | Dictionary keys `scenarios.*.title`, with identical product-name values in the three locales. The completeness test accepts identical values. | 24.3, 25.1, 25.3 |

### Phase 20. Preference infrastructure and providers

Scope: `src/types/i18n.ts`, `src/i18n/locales.ts`, `src/preferences/`, `src/app/providers/`, `index.html`, `vite.config.ts`. Workflow state is not touched. No selector exists yet and no text is translated.

- [x] 20.1 Define preference types, defaults, validators and the locale registry
  - Files: `src/types/i18n.ts`, `src/i18n/locales.ts`, `src/preferences/constants.ts`, `src/types/index.ts`
  - Outcome: `Locale`, `LOCALES`, `DEFAULT_LOCALE`, `FALLBACK_LOCALE`, `isLocale`, `LocaleInfo` and the registry table (`es`/Español/`es-CL`, `en`/English/`en-US`, `pt-BR`/Português (Brasil)/`pt-BR`). `ThemePreference`, `ResolvedTheme`, `THEME_PREFERENCES`, `DEFAULT_THEME_PREFERENCE = "system"`, `isThemePreference`, `UserPreferences`. Storage keys `quantum-studio.theme` and `quantum-studio.locale`. `MessageDescriptor` and `ValidationIssue` types are declared here as types only (their factory and resolver come in Phase 21).
  - Acceptance: type-level tests (`expectTypeOf`) assert the unions and tuples. Unit tests: `isLocale` and `isThemePreference` accept the allowed values and reject `undefined`, `null`, numbers, `"EN"`, `"pt"`, `"pt-br"`, `""` and objects. Defaults are `system` and `es`. The initial locale never reads `navigator.language` (a test with a stubbed `navigator.language = "en-US"` still yields `es`).
  - Req: 22.5, 23.1, 23.2, 24.1, 24.3, 24.4, 28.4
  - Design: 18.3, 19.1, 23.1
  - Depends: 19.6
- [x] 20.2 Implement theme helpers `resolveTheme` and `applyThemeToDocument`
  - Files: `src/preferences/theme.ts`, `src/test/colorSchemeMock.ts`
  - Outcome: `resolveTheme(preference, systemPrefersDark)` (pure) and `applyThemeToDocument(resolved)` that sets, together, `html.dark`, `html[data-theme]` and `style.colorScheme`. A test helper `colorSchemeMock` replaces `matchMedia("(prefers-color-scheme: dark)")` with a controllable source (modern `addEventListener` and legacy `addListener`, and an absent `matchMedia`).
  - Acceptance: property test: `light` and `dark` ignore the system value, `system` follows it, a missing `matchMedia` resolves to Light. Unit tests: the three DOM attributes change together and are idempotent when called twice. No React import.
  - Req: 23.3, 23.4, 23.13, 23.15
  - Design: 23.1, 23.4
  - Depends: 20.1
- [x] 20.3 Implement `PreferencesStore` with guarded `localStorage`
  - Files: `src/preferences/preferencesStore.ts`, `src/preferences/index.ts`, `src/test/storageFakes.ts`
  - Outcome: `createPreferencesStore(access?)` with `read`, `writeTheme`, `writeLocale` and an optional `subscribe` that is a no-op (A20). Only the two keys and only enumerated values are written. Every access, including the `window.localStorage` property read, is inside `try/catch`. The store keeps the last chosen value in memory when writes fail. `storageFakes.ts` provides a memory `Storage` and `createThrowingStorage` (getter throws `SecurityError`, `getItem` throws, `setItem` throws, quota exceeded, `undefined`).
  - Acceptance: unit tests with a fake `Storage`: valid, missing, unknown and wrong-type values give `system` and `es`. Writes touch only the two keys and write plain strings. In every throwing mode `read` returns defaults, writes never throw, and the in-memory value is still returned by `read` after a write. A `storage` event changes nothing and `subscribe` returns a callable no-op.
  - Req: 23.10, 23.11, 24.8, 24.9, 28.1, 28.4, 28.5, 28.9, 28.10
  - Design: 18.3, 18.5
  - Depends: 20.1
- [x] 20.4 Implement `initializePreferences()` as the single initialization
  - Files: `src/preferences/initialPreferences.ts`, `src/preferences/index.ts`
  - Outcome: one function that reads preferences through the store, resolves `system` with `resolveTheme` and the OS preference, applies `lang` and the theme through `applyThemeToDocument`, and publishes a frozen snapshot `{ preferences, resolvedTheme, systemPrefersDark }` on a module-level holder with `getPublishedSnapshot()`. Calling it twice returns the same snapshot without a second DOM write.
  - Acceptance: matrix test (design 14.11): stored `light | dark | system | invalid | missing | throwing` × system `light | dark`. In each case, right after the call and before any render, `data-theme`, `html.dark`, `color-scheme` and `lang` equal the expected values and the snapshot matches. Storage failure gives `system` and `es`. No React import. No storage key other than the two is read.
  - Req: 19.12, 23.2, 23.11, 23.12, 23.13, 24.3, 24.9, 24.14, 28.4, 28.5
  - Design: 23.3, 18.4
  - Depends: 20.2, 20.3
- [x] 20.5 Add the pre-paint entry and wire `index.html` and the build
  - Files: `src/preferences/prepaint.ts`, `index.html`, `vite.config.ts` (and a small build helper if needed), `src/styles/globals.css` (a token `background` for `html` only)
  - Outcome: `prepaint.ts` contains only a call to `initializePreferences()`. The build emits it as a same-origin classic blocking script in `<head>` before the stylesheet link, and `index.html` declares `<meta name="color-scheme" content="light dark">`. The dev server serves the same module. No inline script, no external resource, no CSP hash.
  - Acceptance: `npm run build` succeeds and `dist/index.html` references the pre-paint script before the stylesheet, with no inline `<script>`. A Vitest smoke test executes the built pre-paint file in an isolated jsdom context with stubbed storage and `matchMedia` and asserts it produces exactly the result of `initializePreferences()`. `scripts/securityScan.mjs src dist` still passes. **Clarification risk:** Vite emits ES modules by default and a classic script needs an IIFE output. If a plugin-free approach is not possible, report it before choosing between a small Vite plugin and a post-build IIFE bundle of `prepaint.ts` (both keep one implementation).
  - Req: 19.12, 19.6, 23.12
  - Design: 23.3, 15 (Build)
  - Depends: 20.4
- [x] 20.6 Implement `bootstrapPreferences()` and `main.tsx` wiring
  - Files: `src/app/providers/bootstrapPreferences.ts`, `src/main.tsx`
  - Outcome: `bootstrapPreferences()` returns the published snapshot, or calls `initializePreferences()` once when none exists. It contains no theme resolution, no storage access and no DOM code. `main.tsx` creates the store, calls `bootstrapPreferences()` before `createRoot().render()`, and passes the store and the snapshot to the providers.
  - Acceptance: unit tests: with a published snapshot it returns that object and calls nothing else. Without one it calls `initializePreferences()` exactly once and returns its result. A source-scan test asserts the module imports neither `theme.ts` resolution helpers nor storage APIs. The app boots in the dev server and in `npm run preview`.
  - Req: 19.12, 23.12
  - Design: 18.4, 23.3
  - Depends: 20.4
- [x] 20.7 Implement `LocaleProvider` and `useLocale`
  - Files: `src/app/providers/LocaleProvider.tsx`, `src/hooks/useLocale.ts`, `src/app/providers/index.ts`
  - Outcome: provider that takes its first state from the snapshot, exposes `{ locale, setLocale, locales, info }`, updates `document.documentElement.lang` in a layout effect, and persists through the store. A missing provider throws a clear error. Translator and formatters are added in Phases 21 and 23.
  - Acceptance: component tests: first render equals the snapshot, `setLocale` updates `lang` and writes only `quantum-studio.locale`, an invalid `setLocale` value is rejected, a storage failure keeps the choice for the session, memoized value identity does not change on unrelated re-renders, no consumer is remounted on change (a mount counter stays at 1).
  - Req: 24.7, 24.8, 24.9, 24.14, 28.5
  - Design: 18.1, 18.2, 24.1
  - Depends: 20.6
- [x] 20.8 Implement `ThemeProvider` and `useTheme`
  - Files: `src/app/providers/ThemeProvider.tsx`, `src/hooks/useTheme.ts`
  - Outcome: provider that takes its first state from the snapshot, subscribes to the OS media query (with the legacy listener fallback and removal on unmount), derives `resolved`, applies the theme synchronously in `setPreference` and again in a layout effect, and persists through the store. It never repeats initialization and sets no transition.
  - Acceptance: tests with `colorSchemeMock`: an OS change updates `html.dark`, `data-theme` and `color-scheme` with no remount while the preference is `system` and changes nothing for `light` and `dark` (Edge case 20). Right after `setPreference`, with no timers advanced, the attributes are updated. A missing `matchMedia` and the legacy API work. The listener is removed on unmount. Storage failure keeps the choice for the session.
  - Req: 23.3, 23.4, 23.5, 23.8, 23.10, 23.18, 28.5
  - Design: 18.1, 23.2
  - Depends: 20.6, 20.2
- [x] 20.9 Compose the providers, update test infrastructure and enforce storage boundaries
  - Files: `src/app/AppProviders.tsx`, `src/test/renderWithProviders.tsx`, `src/test/renderWithRouter.tsx`, `eslint.config.js`, the existing provider test that asserts "nothing is written to `localStorage`" (`src/state/*` provider test)
  - Outcome: provider order `LocaleProvider > ThemeProvider > LiveAnnouncerProvider > ServicesProvider > StudioStateProvider > router` (the `PreferenceAnnouncer` is added in 26.3). `renderWithProviders` and `renderWithRouter` accept an injected `PreferencesStore`, initial locale and initial theme. ESLint forbids `localStorage`, `sessionStorage`, `indexedDB`, `document.cookie` and `caches` outside `src/preferences/`. The old "no storage" assertion becomes "only the two preference keys with allowed values are written, and the workflow state is never written" (Req 29.7).
  - Acceptance: tests: the order is asserted by a provider-order test. `StudioStateProvider` has no import from `preferences/`. A preference change leaves `useModernizationState` and `useNewAppState` values deep-equal (reducer receives no action). Unmounting and mounting a fresh tree on the same fake storage restores the preferences and an empty workflow state. A scratch file that uses `sessionStorage` fails lint and is removed.
  - Req: 16.7, 16.9, 16.10, 28.1, 28.2, 28.3, 28.6, 28.7, 28.8, 29.7
  - Design: 1.2, 1.3, 18.1, 18.7
  - Depends: 20.7, 20.8
- [ ] 20.10 Checkpoint: preference infrastructure
  - Acceptance: `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`, `npm run test:e2e` (existing suite, Spanish, unchanged UI) pass. `localStorage` holds only the two preference keys after a full workflow run. `i18n/` and `preferences/` coverage is at least 95 percent (design 14.7).

### Phase 21. Localization core and typed dictionaries

Scope: `src/i18n/`, `src/content/locales/`, `src/hooks/useT.ts`. Pure TypeScript core with no React. No screen text moves yet (Phases 22 and 24 populate the dictionaries).

- [x] 21.1 Define message types, derived keys and typed parameters
  - Files: `src/i18n/messages.ts`, `src/i18n/keys.ts`, `src/i18n/params.ts`, `src/i18n/__tests__/keys.test-d.ts`
  - Outcome: `Messages` (widened structure of the `es` object), `PluralMessage`, `MessageKey` (dotted paths to leaves), `ParamsOf<K>` and `ParamsArgs<K>` derived from the literal `es` text with the placeholder grammar of design 19.4 (`{name}`, `{n:number}`, `{p:percent}`, `{d:date}`, `{dt:datetime}`, `{c:usd}`, `{ms:duration}`, `{items:list}`, `{{`/`}}`), template-literal key families over id types.
  - Acceptance: type-level tests (`*.test-d.ts`, part of `typecheck`): an unknown key, a missing parameter, a wrong parameter type, an extra parameter and a plural message without `other` each fail with `@ts-expect-error`. A seed dictionary compiles. A type-check time budget is recorded (design risk D-R3).
  - Req: 24.11, 25.2, 25.3
  - Design: 19.2, 19.3, 19.4
  - Depends: 20.1
- [x] 21.2 Implement the translator: interpolation, plurals and fallback
  - Files: `src/i18n/translator.ts`, `src/i18n/placeholders.ts`, `src/i18n/__tests__/translator.test.ts`
  - Outcome: `createTranslator(catalogs, locale, options)` returning a callable `TFunction` with `t.locale`. Parser for the grammar, plural selection with `Intl.PluralRules(intlTag)` (categories without text fall back to `other`), fallback to the `es` text with `onMissing(key, locale)` (never the raw key), empty string plus `onMissing` for a missing parameter. User text is inserted once, as plain text, and never re-parsed. Typed placeholders call `Formatters` from a factory argument (a stub until Phase 23).
  - Acceptance: tests: each placeholder kind, `{{`/`}}` literal braces, user text containing `<script>`, `&`, quotes, braces and `{name}` inserted unchanged and once, plural category per `Intl.PluralRules` for counts 0, 1, 2, 5, 21 and 1000000 in each locale (`pt-BR` treats 0 as `one`), fallback with a test catalog where `en` lacks a key returns the `es` text and reports it, a test `onMissing` that throws is wired in test setup. Property test: interpolation never throws for arbitrary user text.
  - Req: 24.12, 24.21, 25.14
  - Design: 19.4, 19.5, 19.6
  - Depends: 21.1
- [x] 21.3 Implement descriptors and error resolution
  - Files: `src/i18n/descriptor.ts`, `src/i18n/errors.ts`, `src/i18n/index.ts`, `src/i18n/__tests__/descriptor.test.ts`
  - Outcome: `msg(key, ...args)` (typed, pure, serializable), `Translator.resolve(descriptor)`, `Translator.error(errorOrIssue)` that resolves `errors.service.<code>` or `errors.validation.<code>` and falls back to `errors.generic` for an unknown code (never the raw code alone), `t.message(descriptor)` and `t.error(...)` on `TFunction`. Services and domain may import `msg` and types only.
  - Acceptance: tests: `msg` output is JSON-serializable and equals `{ key, params }`. An unknown code resolves to `errors.generic`. A code with parameters resolves with them. A descriptor whose key is missing in the Active_Locale falls back to `es`. Type-level test: `msg` rejects a wrong parameter type.
  - Req: 22.5, 25.1, 25.2, 25.5, 25.12, 25.13
  - Design: 20.1, 20.2
  - Depends: 21.2
- [x] 21.4 Create the dictionary structure and the assembled catalogs
  - Files: `src/content/locales/{es,en,pt-BR}/{index,common,shell,scenarios,modernization,newapp,workflow,activity,errors,architecture,cost,a11y}.ts`, `src/i18n/catalogs.ts`
  - Outcome: the three directories with the same file names. `es` files are plain nested `as const` objects, `en` and `pt-BR` are declared against the structure of `es`. Initial content is minimal and non-duplicated: `common.actions.retry`, `common.brand.studio`, `errors.generic` and the keys needed by the tests of 21.1 to 21.3. `catalogs.ts` is the only importer of `content/locales/**`, statically imports all three locales, and declares `type CatalogOf = Record<Locale, Messages>` so structure parity is enforced by `tsc`. Existing `src/content/*.ts` modules are untouched until their consumers migrate.
  - Acceptance: removing a key from `en` or adding an extra key to `pt-BR` fails `typecheck` (verified once with a scratch edit, then reverted). `npm run build` bundles all three locale dictionaries in the main chunk (checked in 30.8). Switching locale requires no import.
  - Req: 24.5, 24.11, 25.4
  - Design: 19.2, 19.3
  - Depends: 21.1
- [x] 21.5 Implement the dictionary completeness, grammar and static-reference test harness
  - Files: `src/content/locales/__tests__/catalogs.test.ts`, `src/test/localeFixtures.ts` (initial)
  - Outcome: tests that flatten each dictionary and compare it with `es`: no missing key, no extra key, no empty text after trim, same plural shape (`one` and `other` present), same placeholder names and kinds. Grammar test: every message parses, braces are balanced, no HTML tag. A reusable helper `expectKeysResolveInAllLocales(keys)` for the static-reference tests that later phases call from their data modules. Failures list the offending keys per locale.
  - Acceptance: each failure kind is demonstrated once with a deliberately broken in-test catalog (missing key, extra key, empty text, placeholder mismatch, missing plural `other`). Property test: placeholder extraction is stable under whitespace and brace escapes. Identical text across locales is allowed.
  - Req: 20.19, 20.16, 24.11
  - Design: 14.8
  - Depends: 21.4, 21.2
- [x] 21.6 Integrate the translator in `LocaleProvider`, add `useT` and test support
  - Files: `src/app/providers/LocaleProvider.tsx`, `src/hooks/useT.ts`, `src/test/renderWithProviders.tsx`, `src/test/setup.ts`
  - Outcome: `LocaleProvider` exposes a memoized `TFunction` per locale (identity changes only when the locale changes). `useT()` returns it. The test setup makes `onMissing` throw. `renderWithProviders` accepts `locale`. A helper `tFor(locale)` returns a translator for assertions in tests.
  - Acceptance: component tests: `useT` outside the provider throws a clear error, a locale change re-renders a consumer in the new locale, `t` identity is stable across unrelated re-renders, no consumer remounts. A test with a missing key in a test catalog throws via `onMissing`.
  - Req: 24.7, 24.12, 29.7
  - Design: 18.2, 19.7
  - Depends: 21.3, 21.4, 20.7
- [x] 21.7 Add localization lint rules and import boundaries
  - Files: `eslint.config.js`
  - Outcome: `no-restricted-imports`: components, hooks, pages, features and layouts cannot import `@/content/locales/**` (only `i18n/catalogs.ts` and tests may). `i18n/` and `domain/` cannot import React. `services/`, `domain/` and `mocks/` cannot import `@/i18n/translator`, `@/i18n/catalogs` or `@/hooks/**` (they may import `msg` and types). `key={locale}` and `key={theme}` are forbidden by a syntax rule.
  - Acceptance: a scratch file for each forbidden import and for `key={locale}` fails lint and is then removed. Existing code still lints (the existing `content/es.ts` imports are not covered by these rules and are removed in Phase 24).
  - Req: 1.7, 1.10, 25.1, 25.12
  - Design: 1.2, 14.9
  - Depends: 21.6
- [x] 21.8 Checkpoint: localization core
  - Acceptance: typecheck (including `*.test-d.ts`), lint, `npm test` and `npm run build` pass. `i18n/` coverage at least 95 percent. The app still renders exactly as before.

### Phase 22. Structured messages and service/domain refactoring

Scope: `src/types`, `src/services`, `src/domain`, `src/mocks/data`, `src/state`, the simulation hooks and the minimum consumer changes that keep each task compiling and the Spanish UI identical. Result: no resolved user-facing text below the presentation layer (Req 25). Stable ids, codes and technical names do not change.

- [x] 22.1 Replace `ServiceError.message` with a code and parameters
  - Files: `src/types/common.ts`, `src/services/contracts/common.ts`, `src/services/mock/infra/errors.ts`, `src/services/mock/infra/failureInjector.ts`, `src/utils/serviceError.ts`, `src/test/contracts/serviceContract.contract.ts`, `src/content/locales/*/errors.ts`
  - Outcome: `ServiceError { code: ServiceErrorCode; params?: Record<string, string | number> }` with no `message`. `errors.service.<code>` keys for every `ServiceErrorCode` (including `ABORTED`, the injected failure code, and the per-service failures) plus `errors.generic`. Mock error factories and the failure injector produce codes and params only. The reusable contract suite asserts `code` and `params` instead of `message` (Req 29.7). Consumers that show an error call `t.error(error)` (the minimal change in the screens that render `error.message`).
  - Acceptance: unit tests: every `ServiceErrorCode` has an `errors.service.*` key resolving to non-empty text in the three locales (static-reference helper from 21.5). Contract suite passes against every mock. The Spanish error text shown in the UI is unchanged. `ServiceError` contains no `message` field (type-level test). An unknown code renders `errors.generic`.
  - Req: 15.10, 22.5, 25.1, 25.5, 25.12, 29.4
  - Design: 20.1, 20.2, 7.3
  - Depends: 21.8
- [x] 22.2 Return validation issues as codes and make duplicate detection locale-independent
  - Files: `src/domain/validation/{validateCustomRequirements,normalize,customRequirementsRules}.ts`, `src/features/newapp/components/validationMessages.ts` (removed), `src/features/newapp/hooks/useCustomRequirementsForm.ts`, `src/features/newapp/components/CustomRequirementsForm.tsx`, `src/features/newapp/components/ListField.tsx`, `src/content/locales/*/errors.ts`
  - Outcome: `validateCustomRequirements` returns `ValidationIssue { field, code, params }` (for example `{ min, max }`), with no text and no locale. Duplicate detection uses `normalize("NFC").toLowerCase()` (D24). `errors.validation.<code>` keys. The form hook stores no text. Each field renders `t.error(issue)` and keeps `aria-describedby` and the focus order. `validationMessages.ts` is deleted.
  - Acceptance: the existing boundary tests (min minus 1, min, max, max plus 1 for every rule in Req 8) are kept and assert codes and params. Duplicate tests pass without `toLocaleLowerCase("es")`. Property test: validation result is identical regardless of the Active_Locale and `toCustomRequirements` is still idempotent. Component tests: errors displayed during a locale change stay on the same field with focus and values preserved (verified in 26.4, here the component re-resolves from stored issues).
  - Req: 8.12, 8.21, 8.22, 8.23, 25.10, 25.11
  - Design: 20.4, D24
  - Depends: 22.1
- [x] 22.3 Convert step definitions and status text to ids
  - Files: `src/domain/steps/{assessmentSteps,generationSteps,stepDefinition}.ts`, `src/components/simulation/*`, `src/content/locales/*/workflow.ts`, `src/content/workflow.ts` (retired in 24.2)
  - Outcome: step definitions keep ids, order and weights only. Names and descriptions come from `workflow.<kind>.steps.<id>.name` and `.description`, status text from `workflow.status.<status>`, progress text from a parameterized key. `ProgressTimeline`, `ProgressSummary`, `ActivityMessage`, `SimulationErrorPanel` and `CompletionPanel` resolve text through `useT` (their props are ids, statuses and descriptors).
  - Acceptance: tests: 8 and 10 steps in the exact order of Req 5.2 and 9.2, ids unchanged, each of the four statuses shown by text, percent value shown. Static-reference test: every step id has name and description keys in all three locales. Existing component tests still pass with the Spanish text resolved from the dictionary.
  - Req: 5.2, 5.18, 9.2, 9.18, 22.3, 25.6, 29.5
  - Design: 19.8, 20.1
  - Depends: 22.1
- [x] 22.4 Convert activity messages to descriptors
  - Files: `src/mocks/data/activityMessages.ts`, `src/services/mock/infra/jobRunner.ts`, `src/services/contracts/common.ts` (`StepEvent`), `src/state/simulationReducer.ts`, `src/types/state.ts`, `src/content/locales/*/activity.ts`
  - Outcome: activity data becomes a table indexed by step id and position, each entry a `MessageDescriptor` (`{ key, params: { name } }`), at least two per step. `StepEvent` and `SimulationState.activityMessage` hold descriptors. The runner picks the next descriptor by step and position, so the sequence does not depend on the locale or on any re-render.
  - Acceptance: tests: at least two descriptors per step, `{name}` is passed as a raw parameter, the job emits a deterministic sequence (deep equal across two runs and across Active_Locales), the reducer stores no text (type test plus a property test over generated actions), existing `jobRunner` timing tests (order, no percent decrease, resume, abort leaves 0 timers, 20 to 40 s and 25 to 50 s ranges) still pass. Names with `<script>`, quotes, ampersand and braces appear as plain text when resolved.
  - Req: 5.5, 5.6, 5.18, 9.5, 9.6, 9.18, 16.9, 25.6, 25.9, 25.14, Edge case 22
  - Design: 20.1, 20.3, 5.2
  - Depends: 22.3
- [x] 22.5 Convert legacy applications, templates and report data to keys
  - Files: `src/mocks/data/{legacyApplications,templates,templateDescriptions}.ts`, `src/types/modernization.ts`, `src/types/newapp.ts`, `src/services/mock/mockReportService.ts`, `src/services/contracts/report.ts`, `src/content/locales/*/{modernization,newapp}.ts`
  - Outcome: records keep `id`, technology id, technology display name, version, `ageYears`, `complexity` and `criticality` ids, `iconKey`, traits and usage profile. `name` and `description` become `nameKey` and `descriptionKey`. Complexity, criticality and business-domain labels resolve from dictionary keys. The report metadata carries an `engine` id (`modernization.report.engine.<id>`) and an ISO 8601 `generatedAt`. Technology and version names (for example "COBOL / IBM z/OS", "Java 8 / Spring") stay unchanged and are not dictionary values (A23).
  - Acceptance: tests: data has no Spanish literals, every referenced key resolves in all three locales (static reference), identifiers, stacks, 4 complexity values, 4 criticality values, 8 templates and 15 applications are unchanged, report metadata contains only ISO date strings and numbers, service results are deep-equal under each Active_Locale. The catalog and template screens render the same Spanish text.
  - Req: 4.1 to 4.5, 6.3, 7.1, 22.4, 24.13, 25.4, 26.6
  - Design: 19.8, 6.2, 6.4
  - Depends: 22.1
- [x] 22.6 Convert architecture data and output to keys and descriptors
  - Files: `src/mocks/data/{awsServiceCatalog,templateArchitectureProfiles}.ts`, `src/domain/architecture/{deriveTraits,selectServices,buildConnections,generateArchitecture,layoutDiagram}.ts`, `src/types/*`, `src/features/newapp/architecture/*`, `src/content/locales/*/architecture.ts`
  - Outcome: service category, description, responsibility, rationale, summary, layer titles, connection labels, legend entries and the diagram text alternative are keys or descriptors. AWS service names stay in data. `deriveTraits` uses the `es`, `en` and `pt-BR` keyword lists together, so the same custom requirements give the same architecture in every Active_Locale (D24). The architecture components resolve descriptors with `useT`.
  - Acceptance: existing architecture tests (required layers, conditional Cognito and Bedrock, RDS versus DynamoDB mapping, every connection valid, no overlap, deterministic) pass unchanged in behavior. New tests: output contains no resolved text, same result for the same input under each Active_Locale, keywords in each of the three locales produce the same traits, every referenced key resolves in all three locales, AWS service names are unchanged.
  - Req: 11.2, 11.5, 11.7, 11.18, 25.4, 25.11, 29.5
  - Design: 19.8, 11.1, D24
  - Depends: 22.1
- [x] 22.7 Convert cost data and output to keys and descriptors
  - Files: `src/mocks/data/pricing.ts`, `src/domain/cost/{calculateCostComparison,pricingModel}.ts`, `src/services/mock/mockCostEstimationService.ts`, `src/features/newapp/cost/{RegionNotice,UsageProfileSummary,CostSummaryBanner,CostTable,CostCardList,CostComparisonSection}.tsx`, `src/content/locales/*/cost.ts`
  - Outcome: usage-profile labels, assumptions, basis texts, notices, the highlight text and the region suffix are keys or descriptors. Region names and codes (`São Paulo (sa-east-1)`, `US East N. Virginia (us-east-1)`) and `USD` stay out of the dictionary. The two disclaimers and the regional-alternative label are the keys `cost.notice.*` and `cost.regionalAlternative` (A17 isolation, provisional wording). Estimation stays in integer cents. Number formatting is not changed in this task (Phase 23).
  - Acceptance: existing cost tests (totals equal sum of rows, non-negative, determinism, equal totals, zero totals, property tests) pass unchanged. New tests: output carries only numbers and descriptors, identical results under each Active_Locale, no region label contains "Chile" as a region name, the `es` disclaimers keep the wording of design 12.3, wording tests import the keys and not literals so a change to A17 edits only dictionaries.
  - Req: 12.1, 12.6 to 12.10, 12.19, 12.20, 25.4, 25.11, 29.5, A17 (pending)
  - Design: 12.3, 12.4, 19.8, 0.1
  - Depends: 22.1
- [x] 22.8 Make announcements and navigation messages descriptor-based
  - Files: `src/app/providers/LiveAnnouncerProvider.tsx`, `src/hooks/{useAnnounce,useWorkflowNavigation,useLeaveGuard}.ts`, `src/layouts/{WorkflowGuard,RedirectNotice,LeaveGuard}.tsx`, `src/app/routes.ts`
  - Outcome: `announce(textOrDescriptor, politeness?)` resolves descriptors with the latest translator at send time. Redirect reasons in router state are `MessageKey`s. The leave-confirmation and redirect texts come from keys. Route `handle` titles are keys (the title text resolves at render).
  - Acceptance: tests: an announcement sent with a descriptor is resolved in the Active_Locale at send time. A redirect shows the notice from a key. The existing announcement tests (progress, errors, completion in the polite and assertive regions) pass. Announcements are driven by transitions of `runId`, step id and status, not by the translator identity (spy test, completed in 22.9).
  - Req: 17.5, 18.8, 25.9, 3.7
  - Design: 20.3, 3.4
  - Depends: 22.3, 22.4
- [x] 22.9 Verify that a language change does not disturb running simulations
  - Files: `src/hooks/useSimulationRunner.ts` (only if a defect is found), `src/app/simulation.localeSwitch.test.tsx`
  - Outcome: integration tests with the real route table, fake timers and a locale switch through `LocaleProvider` (the selector UI comes in Phase 26). `useSimulationRunner` and request effects must not depend on `t`.
  - Acceptance: following design 14.9. Assessment at step 3 and generation at a mid step: record `runAssessment`/`runGeneration` call count, `vi.getTimerCount()`, percent, current step and statuses, switch `es → en → pt-BR → es` without advancing timers, and assert they are unchanged. Advance to completion and compare the activity descriptor sequence with a control run that never switched (deep equal). Live-region log shows no earlier message again and new announcements use the new locale. Auto-navigation fires at the same fake time as the control. A failure injected at assessment step 5 and at the generation final step stays `failed` after a switch, the error text changes, and retry resumes at the failed step (Edge cases 12, 17). Spy test: effects of `useSimulationRunner` do not re-run when the translator changes. Ten rapid switches leave one run and no extra service call (Edge case 21).
  - Req: 5.19, 9.19, 25.7, 25.8, 25.9, 28.6, 20.21, Edge cases 12, 17, 21
  - Design: 14.9, 20.3, 5.3
  - Depends: 22.8
- [ ] 22.10 Add locale-neutrality guards and the replaceability test
  - Files: `src/test/localeNeutrality.test.ts`, `src/test/contracts/*` (extended), `src/test/ServicesConsumer.tsx`, `src/test/createTestServices.ts`
  - Outcome: (a) a guard test that fails on Spanish diacritics or Spanish sentences in string literals under `services/`, `domain/` and `mocks/` (AWS and region names allow-listed, and the generated-app blueprints allow-listed until Phase 29 moves their text). (b) Contract tests asserting that user-facing fields of every service result are descriptors, keys or codes, that every referenced key exists in all three locales, and that results are identical under each Active_Locale. (c) The replaceability test renders the screens with a stub `Services` that returns codes and keys only and asserts that text appears in all three locales with no component change.
  - Acceptance: the guard fails when a Spanish literal is added to a scratch service file. Contract tests pass for the seven capabilities of Req 15.1. The replaceability test passes without importing a mock module.
  - Req: 1.11, 15.12, 20.20, 25.1, 25.4, 25.11, 25.13
  - Design: 14.12, 20.5, 1.2
  - Depends: 22.2 to 22.7
- [x] 22.11 Checkpoint: structured messages
  - Acceptance: `npm run typecheck`, `npm run lint`, full `npm test`, `npm run build` and the existing Playwright suite pass with the Spanish UI unchanged. Seeded `en` and `pt-BR` values exist for every key added in this phase. No Spanish literal remains in `services/`, `domain/` (except the HTML generator, Phase 29) or `mocks/`.

### Phase 23. Locale-aware formatting

Scope: `src/i18n/formatters.ts`, `src/hooks/useFormatters.ts`, and the consumers of `utils/format.ts`, `utils/money.ts` and `features/newapp/cost/costFormat.ts`. Tasks 23.1 and 23.2 can start after Phase 21. Task 23.3 needs Phase 22.

- [x] 23.1 Implement `createFormatters` and the grouping configuration point
  - Files: `src/i18n/formatters.ts`, `src/i18n/__tests__/formatters.test.ts`
  - Outcome: pure `createFormatters(locale)` cached per locale, with `dateTime`, `date`, `number`, `integer`, `percent`, `money`, `moneyWithCode`, `duration`, `list`, `pluralCategory` and `collator` (design 21.2 and 21.3). Dates use explicit component options (month `long`, `hourCycle: "h23"`, `timeZoneName: "short"`), accept an optional `timeZone`, and throw `RangeError` on invalid input. Money is integer cents with exactly two decimals, `USD` after a no-break space. Percent takes a fixed `fractionDigits` per call site. The single constant `FOUR_DIGIT_GROUPING` (provisional value `"always"`, pending A18) feeds `useGrouping` for number, integer, money and percent, with the feature check and `formatToParts` fallback of design 21.3.
  - Acceptance: table-driven fixtures per locale with explicit `timeZone`: date-time (spelled month, never numeric-only), 0, 999, 1000, 1234.56, 1234567.89, money for 0, 5, 99, 100, 123456 and 100000000 cents, percent, durations (850 ms, 1 s, 30 s, 65 s, 1 h), lists, plural categories, collation (ñ, ç, accents, case). Expected strings are compared after normalizing no-break and narrow no-break spaces. Alternating `createFormatters("es")` and `("en")` proves no captured locale. The A18 table is parameterized by `FOUR_DIGIT_GROUPING`, so a different decision changes one constant and one table. Invalid inputs throw `RangeError`.
  - Req: 26.1 to 26.5, 26.7, A18 (pending)
  - Design: 21.1 to 21.4, 0.1
  - Depends: 21.8
- [x] 23.2 Connect formatters to the translator and add `useFormatters`
  - Files: `src/i18n/translator.ts`, `src/app/providers/LocaleProvider.tsx`, `src/hooks/useFormatters.ts`
  - Outcome: typed placeholders (`{n:number}`, `{p:percent}`, `{d:date}`, `{dt:datetime}`, `{c:usd}`, `{ms:duration}`, `{items:list}`) use the Active_Locale formatters. `LocaleProvider` exposes memoized `Formatters` next to `TFunction`. `useFormatters()` returns new text immediately after a locale switch.
  - Acceptance: tests: each placeholder kind renders per locale, a component using `useFormatters` changes text in the same commit as a locale switch, identity stability like `t`, property test: for random integer cents the displayed total equals the sum of displayed rows (parsed back) and the displayed difference equals the difference of displayed totals, in every locale (Req 26.7, Edge case 14).
  - Req: 26.1, 26.6, 26.7, Edge case 14
  - Design: 18.2, 21.2, 21.4
  - Depends: 23.1, 21.6
- [x] 23.3 Replace the old formatters in cost, report and simulation screens
  - Files: `src/utils/format.ts` (removed), `src/utils/money.ts` (removed or reduced to cents arithmetic), `src/features/newapp/cost/costFormat.ts` (removed), `src/features/newapp/cost/*`, `src/features/modernization/components/{ReportMetadataList,ReportSummary}.tsx`, `src/components/simulation/*`, the existing tests of those modules
  - Outcome: dates, money with the `USD` code, percentages (difference uses one fraction digit in every locale), durations and plurals are produced by `useFormatters` and the typed placeholders. Components no longer call `Intl`, `toLocale*String` or `localeCompare`. Existing formatter tests move to `i18n/formatters` with their assertions kept (Req 29.7).
  - Acceptance: tests: cost table and cards show two decimals and the `USD` code in each locale, the difference is shown as an absolute USD amount and a percentage in each locale, the cheaper region keeps its text label, displayed totals equal the displayed sum of rows in each locale, report date-time is local and unambiguous in each locale, equal totals still highlight no region. Spanish output equals the previous output except for the A18-controlled grouping case, which is recorded in the test table.
  - Req: 6.10, 12.11, 12.12, 12.17, 12.18, 26.1 to 26.5, 26.7, Edge cases 13, 14
  - Design: 21.3, 12.1, 8.5
  - Depends: 23.2, 22.7
- [x] 23.4 Enforce centralized formatting by lint
  - Files: `eslint.config.js`
  - Outcome: `Intl.*`, `toLocaleString`, `toLocaleDateString`, `toLocaleTimeString`, `toLocaleUpperCase`, `toLocaleLowerCase` and `localeCompare` are forbidden outside `src/i18n/`. The only other exception is the HTML generator's runtime formatting, which is added in 29.6 under an explicit disable with a comment.
  - Acceptance: a scratch file with each forbidden call fails lint and is removed. The whole project lints with no remaining violation (any leftover call found is moved to `i18n/`).
  - Req: 26.1, 25.11, 1.7
  - Design: 1.2, 21.2
  - Depends: 23.3
- [x] 23.5 Checkpoint: formatting
  - Acceptance: typecheck, lint, full `npm test`, `npm run build` and the existing Playwright suite pass. The A18 table passes with the provisional value and fails only in the A18 table when the constant is flipped (verified once, then reverted). `i18n/` coverage at least 95 percent.

### Phase 24. Spanish UI migration to dictionaries

Scope: every component, page and layout reads Studio text through `useT`. The visible UI stays Spanish and identical, so the existing e2e suite is the regression guard. Each task adds the `es` keys for its area and seeds `en` and `pt-BR` with the same text.

- [x] 24.1 Migrate the application shell and navigation
  - Files: `src/layouts/{AppShell,Header,MobileNav,Footer,SkipLink,StepIndicator,WorkflowLayout,RouteFallback,navItems}.ts*`, `src/app/routes.ts`, `src/hooks/useDocumentTitle.ts`, `src/content/locales/*/shell.ts`, `src/content/es.ts` (shell portion)
  - Outcome: header, navigation labels, mobile menu, footer disclaimer line, skip link, "Paso N de 3", route titles and the return-to-start control come from `shell.*`. `useDocumentTitle(titleKey)` returns `"<title> · Quantum Studio"` and re-runs when the translator changes, so the title updates on a locale switch without a route change. The product name is not translated.
  - Acceptance: existing shell tests and the shell Playwright check (11.6) pass. New tests: `useDocumentTitle` updates when the locale changes without a route change, the step indicator is parameterized (`{current}`, `{total}`), route titles resolve for the 8 routes, no literal Spanish text remains in these files.
  - Req: 3.1, 3.10, 18.7, 24.10, 24.15
  - Design: 24.2, 19.7
  - Depends: 23.5
- [x] 24.2 Migrate common, form and simulation components
  - Files: `src/components/common/*`, `src/components/form/*`, `src/components/simulation/*`, `src/components/ui/*` (default labels only), `src/content/locales/*/{common,a11y}.ts`, `src/content/workflow.ts` (removed)
  - Outcome: `StatePanel`, skeleton labels, `ConfirmDialog`, `DisclaimerBanner`, `CharCounter`, `Field` required marker, `IconButton` names, simulation panels and all accessible names come from keys. Counters and counts use plural and number placeholders. The legacy `content/workflow.ts` is deleted.
  - Acceptance: existing component and axe tests pass. New tests: the counter text is announced politely and pluralizes by locale rules, accessible names exist for every icon-only control (type-enforced), no literal Spanish text remains in these directories.
  - Req: 13.9, 17.1, 17.2, 18.1, 24.10, 24.21
  - Design: 19.7, 13.6
  - Depends: 24.1
- [x] 24.3 Migrate the scenario selector, not-found and error screens
  - Files: `src/pages/{ScenarioSelectorPage,NotFoundPage,ErrorScreen}.tsx`, `src/components/layout/{Hero,ScenarioCard}.tsx`, `src/content/locales/*/{scenarios,shell,errors}.ts`
  - Outcome: scenario titles resolve from `scenarios.<id>.title` (values are the product names "Quantum App Modernization" and "Quantum Solution Development" in all three locales, A24 isolated to these two keys per locale), descriptions from `scenarios.<id>.description`, and not-found and error text from keys. `ErrorScreen` and `NotFoundPage` render inside all providers.
  - Acceptance: existing selector tests (navigation, keyboard, reset, title, focus, axe) pass. New tests: the not-found screen and the error screen render translated text, a thrown render error shows the error screen with the link to the selector, the completeness test accepts identical scenario titles across locales, no raw key is visible.
  - Req: 2.1, 2.6, 17.4, 24.10, 24.13, A24 (pending)
  - Design: 19.2, 18.1
  - Depends: 24.1
- [x] 24.4 Migrate the Modernization catalog and introduce the catalog search strategy
  - Files: `src/features/modernization/{components,hooks}/*`, `src/domain/catalog/filterLegacyApplications.ts` (signature unchanged), `src/features/modernization/hooks/catalogSearchStrategy.ts`, `src/content/locales/*/modernization.ts`, `src/content/modernization.ts` (catalog portion)
  - Outcome: toolbar, filters, count (plural), cards, table headers, selection summary, hidden notice, empty and error panels from keys. `useLegacyCatalog` builds each application's search text through a `CatalogSearchStrategy`. The default strategy concatenates the name, description and technology display name resolved in the Active_Locale and lower-cases both sides (literal `includes`, regex metacharacters stay literal). Ordering uses `formatters.collator`. Filters and selection are ids. A22 isolation: an alternative strategy that indexes all three locales can be swapped in without changing `filterLegacyApplications`.
  - Acceptance: existing catalog tests (each filter alone, combined, whitespace-only, metacharacters, clear, empty, hidden selection, retry, long names) pass. New tests: search matches the text displayed in the Active_Locale, user search text is never altered, filters and selection survive a locale change, collation orders `ñ` and accents per locale, the count message pluralizes per locale, a stub alternative strategy proves the swap point.
  - Req: 4.6 to 4.18, 24.17, 24.18, 24.21, 24.22, A22 (pending), Edge cases 1, 2, 3
  - Design: 19.9, 8.2
  - Depends: 24.1, 23.2, 22.5
- [x] 24.5 Migrate the Modernization assessment and report screens
  - Files: `src/features/modernization/pages/{LegacySelectionPage,AssessmentPage,ReportPage}.tsx`, `src/features/modernization/components/{ReportSummary,ReportMetadataList,ReportPlaceholder,reportContent}.ts*`, `src/content/locales/*/modernization.ts`
  - Outcome: page text, controls, report labels, status "Completado", placeholder text and error panels from keys. The report placeholder keeps its single swap point.
  - Acceptance: existing tests for the three pages and the group integration test (14.7) pass in Spanish. The placeholder swap test still passes. No literal Spanish text remains in `features/modernization`.
  - Req: 3.1, 5.1, 6.1 to 6.10, 24.10
  - Design: 8.4, 8.5
  - Depends: 24.4, 24.2
- [x] 24.6 Migrate New App source selection and the custom form
  - Files: `src/features/newapp/{pages/AppSourcePage,components/*,hooks/useTemplates}.ts*`, `src/content/locales/*/newapp.ts`, `src/content/newapp.ts` (source and form portion)
  - Outcome: source switch, template cards, form labels, hints, placeholders, list field controls, the 12 business-domain labels (stable ids, labels from keys, "Other" with free text) and counters from keys. User-entered values are never translated or altered.
  - Acceptance: existing tests (template selection, form states, errors, focus, duplicate rejection, escaping of script text) pass. New tests: business-domain ids are unchanged and labels resolve in all three locales, entered values stay unchanged when the locale changes, counters pluralize correctly.
  - Req: 7.1 to 7.8, 8.1 to 8.23, 24.10, 24.17
  - Design: 8.3
  - Depends: 24.2, 22.2, 22.5
- [x] 24.7 Migrate New App generation and result screens
  - Files: `src/features/newapp/{pages/GenerationPage,pages/ResultPage,components/{GeneratedAppPanel,AppPreview},architecture/*,cost/*,hooks/*}.ts*`, `src/content/locales/*/{newapp,architecture,cost,a11y}.ts`
  - Outcome: result sections, launcher and blocked-pop-up alert texts, preview `title` (`a11y.preview.title`), diagram text alternative, legend, service and connection lists, cost labels and notices from keys. Artifact-derived text on New App-2 keeps a `lang` hook point (set in 29.8).
  - Acceptance: existing tests (10 steps, result sections, cache, independent retry, Blob lifecycle, architecture, cost, disclaimers) pass. The diagram text alternative still lists services and relationships. No literal Spanish text remains in `features/newapp`.
  - Req: 9.1 to 9.17, 10.1 to 10.14, 11.8 to 11.16, 12.6 to 12.12, 24.10
  - Design: 8.6, 19.7
  - Depends: 24.6, 22.6, 22.7, 23.3
- [ ] 24.8 Retire the legacy content modules and add the hardcoded-copy guard
  - Files: `src/content/{es,modernization,newapp,workflow}.ts` (removed), `src/test/noHardcodedCopy.test.ts`, tests that imported those modules
  - Outcome: no module imports `src/content/*.ts` outside `content/locales`. Tests that asserted exact Spanish strings now use the typed `es` accessors (`tFor("es")`) with their assertions kept (Req 29.7). A guard test scans `src/**/*.tsx` for JSX text nodes and for `aria-label`, `title`, `placeholder`, `alt` literals that contain letters, with an allow-list for product names, AWS names and technical identifiers.
  - Acceptance: the guard fails on a scratch component with a literal label and passes on the project. The assertions on the exact region labels and on "no region labeled Chile" (2.8) are preserved and now read keys. `npm run build` bundle contains no unused dictionary file.
  - Req: 24.10, 24.11, 29.7
  - Design: 19.7, 14.8
  - Depends: 24.3, 24.5, 24.7
- [ ] 24.9 Checkpoint: Spanish UI on dictionaries
  - Acceptance: typecheck, lint, full `npm test`, `npm run build` and the full existing Playwright suite pass with the Spanish UI visually and textually unchanged. Axe checks pass. No `src/content/*.ts` legacy module remains.

### Phase 25. English and Brazilian Portuguese translations

Scope: replace every seeded value in `content/locales/en` and `content/locales/pt-BR`. Product names, AWS service names, technology and version names, region names and codes, currency codes and route paths are not translated. Translation text follows the plural, placeholder and no-HTML rules of design 19. Wording needs review by a fluent reader before release (risk D-R7).

- [x] 25.1 English: shell, common, scenarios, accessibility, errors, workflow and activity
  - Files: `src/content/locales/en/{common,shell,scenarios,a11y,errors,workflow,activity}.ts`
  - Outcome: complete English text, including route titles, step names and descriptions, status text, activity messages (at least two per step, with `{name}`), service errors, validation messages, announcements and accessible names. Scenario titles stay the product names (A24).
  - Acceptance: completeness and grammar tests pass for `en`. Plural messages provide the categories English needs. Seeded-value report shows zero remaining seeds for these files.
  - Req: 24.1, 24.10, 24.11, 24.13, 25.5, A24 (pending)
  - Design: 19.2, 19.10
  - Depends: 24.9
- [x] 25.2 English: modernization, new application, architecture and cost
  - Files: `src/content/locales/en/{modernization,newapp,architecture,cost}.ts`
  - Outcome: complete English text for the 15 legacy application names and descriptions (technology and version names unchanged), complexity and criticality labels, template names and descriptions, business-domain labels, form text, architecture descriptions, responsibilities, connection labels, cost notices, assumptions and labels. `cost.regionalAlternative` and `cost.notice.*` use provisional wording (A17).
  - Acceptance: completeness and grammar tests pass. A static test confirms no region label calls `sa-east-1` a Chile region and that both disclaimers are displayed in `en`. Seeded-value report shows zero seeds for these files.
  - Req: 4.2, 7.2, 8.5, 11.11, 12.6 to 12.10, 12.20, 24.10, A17 (pending)
  - Design: 12.3, 19.8
  - Depends: 25.1
- [x] 25.3 Brazilian Portuguese: shell, common, scenarios, accessibility, errors, workflow and activity
  - Files: `src/content/locales/pt-BR/{common,shell,scenarios,a11y,errors,workflow,activity}.ts`
  - Outcome: same scope as 25.1 in Brazilian Portuguese, with CLDR plural rules (`pt-BR` selects `one` for 0 and 1).
  - Acceptance: completeness and grammar tests pass for `pt-BR`. Plural tests cover counts 0, 1, 2, 5, 21 and 1000000. Seeded-value report shows zero seeds for these files.
  - Req: 24.1, 24.10, 24.11, 24.21, 25.5, A24 (pending)
  - Design: 19.5, 19.10
  - Depends: 25.1
- [x] 25.4 Brazilian Portuguese: modernization, new application, architecture and cost
  - Files: `src/content/locales/pt-BR/{modernization,newapp,architecture,cost}.ts`
  - Outcome: same scope as 25.2 in Brazilian Portuguese. `cost.regionalAlternative` is provisionally "alternativa regional para o Chile" (A17).
  - Acceptance: completeness and grammar tests pass. Both disclaimers are displayed in `pt-BR` and no region is labeled as Chile. Seeded-value report shows zero seeds for these files.
  - Req: 4.2, 7.2, 8.5, 11.11, 12.6 to 12.10, 12.20, 24.10, A17 (pending)
  - Design: 12.3, 19.8
  - Depends: 25.2, 25.3
- [x] 25.5 Verify generated and static content references
  - Files: `src/content/locales/__tests__/staticReferences.test.ts`
  - Outcome: static-reference tests iterate every data module (legacy applications, templates, step definitions, activity descriptors, architecture and cost catalogs, error codes, validation codes, layers, business domains) and assert that every referenced key resolves to non-empty text in all three locales and that each `ServiceErrorCode` and `ValidationCode` has an `errors.*` key.
  - Acceptance: tests pass. Removing one `pt-BR` value in a scratch edit fails the test with the key listed, then is reverted.
  - Req: 20.19, 20.20, 24.11
  - Design: 14.8
  - Depends: 25.4
- [x] 25.6 Add the untranslated-value report and release guard
  - Files: `src/content/locales/__tests__/translationStatus.test.ts`, `src/content/locales/translationAllowList.ts`
  - Outcome: a test that fails when a non-allow-listed key in `en` or `pt-BR` is identical to its `es` value (catches seeded values). The allow-list holds brand names, technical names and a short reviewed list of words identical across languages, each with a reason. A17 and A24 keys are listed as provisional, not as exceptions to the check.
  - Acceptance: a deliberately seeded value fails the test. The project passes with zero unexplained identical values.
  - Req: 24.10, 24.11
  - Design: 19.10, 14.8 (D-R7)
  - Depends: 25.5
- [x] 25.7 Checkpoint: complete translations
  - Acceptance: typecheck, lint, full `npm test` and `npm run build` pass. The completeness, grammar, static-reference and translation-status tests pass. A human wording review of `en` and `pt-BR` is requested before release and recorded in 30.10 (it is not an automated check).

### Phase 26. Language selector and persistence

Scope: selector UI, announcements and persistence behavior for the Locale. The theme control is added in Phase 28 inside the same container.

- [ ] 26.1 Build `LanguageSelector`
  - Files: `src/components/common/LanguageSelector.tsx`, `src/content/locales/*/shell.ts` (labels)
  - Outcome: native `<select>` with an accessible name in the Active_Locale and options "Español", "English", "Português (Brasil)", each with its own `lang`. It calls `setLocale` only, is never remounted by a change (no `key`), and uses touch targets of at least 44 by 44 px on mobile.
  - Acceptance: component tests: three options with the correct `lang` and native names, keyboard-only operation, the accessible name changes with the locale, focus stays on the select after a change, the selected option is exposed to assistive technology and is not indicated by color alone, a mount counter shows no remount, axe clean.
  - Req: 24.2, 24.6, 24.19, 18.9
  - Design: 23.7, D22
  - Depends: 25.7, 20.7
- [ ] 26.2 Integrate `PreferenceControls` in the header, the mobile menu and standalone screens
  - Files: `src/components/common/PreferenceControls.tsx`, `src/layouts/{Header,MobileNav}.tsx`, `src/layouts/StandaloneHeader.tsx`, `src/pages/{NotFoundPage,ErrorScreen}.tsx`
  - Outcome: `PreferenceControls` groups the selectors. Inline in the header from 1024 px. Below 1024 px a "Preferencias" group inside the menu sheet, reachable in at most two interactions. `StandaloneHeader` renders the same controls on the not-found and error screens. The group wraps and uses `min-w-0` so it never creates horizontal scrolling or overlaps other header controls.
  - Acceptance: component tests: the selector exists on all 8 screens including not-found and the error boundary, inline from 1024 px and inside the sheet below it, menu open and close by keyboard still works with focus return, `pt-BR` labels at 320, 768 and 1024 px do not overflow (component-level layout checks), axe clean.
  - Req: 23.6 (container only), 23.17, 24.6, 24.19, 14.13
  - Design: 23.7, 13.1, 24.5
  - Depends: 26.1
- [ ] 26.3 Implement `PreferenceAnnouncer` for language changes
  - Files: `src/app/providers/PreferenceAnnouncer.tsx`, `src/app/AppProviders.tsx`, `src/content/locales/*/a11y.ts`
  - Outcome: a component that renders `null`, is placed below `StudioStateProvider` and above the router, and after the first render announces one polite message per Locale change, resolved with the translator of the **new** Locale and naming the new language (`a11y.localeChanged` with the native name). The last pending message replaces an earlier one on rapid changes. It never moves focus and `useRouteFocus` ignores preference changes. The theme branch is added in 28.2.
  - Acceptance: tests: no announcement on first render, one polite announcement per change in the new locale and naming the language, rapid changes leave only the last message, focus stays on the selector, no simulation message is repeated by the locale change.
  - Req: 24.16, 18.8, 25.9
  - Design: 18.6, 24.3
  - Depends: 26.1, 22.8
- [ ] 26.4 Test that a language change preserves all workflow state
  - Files: `src/app/locale.preservation.test.tsx`
  - Outcome: integration tests with the real route table and the keyboard-operated selector, following design 14.9, on each workflow screen.
  - Acceptance: set up route, search text, filters, selection, custom form values and touched flags, an open confirmation dialog, mode and scroll position, switch `es → en → pt-BR → es`, and assert that every value is unchanged while texts change, that `document.documentElement.lang`, the document title and the visible plural and format text follow, and that focus stays on the selector. A Spanish custom name shown in `en` and `pt-BR` stays identical (Edge case 19). Validation errors displayed during a switch stay on the same field in the new locale with focus and values preserved. A completed simulation is not re-run and no confirmation dialog appears. Ten rapid switches leave the last choice.
  - Req: 8.22, 8.23, 24.14, 24.15, 24.17, 24.18, 28.6, 20.18, Edge cases 19, 21
  - Design: 14.9
  - Depends: 26.2, 26.3, 22.9
- [ ] 26.5 Test language persistence and storage fallback
  - Files: `src/app/locale.persistence.test.tsx`
  - Outcome: tests with `storageFakes` for the Locale.
  - Acceptance: a stored `en` is restored on reload and `lang`, title and texts follow. A missing, unknown or wrong-type stored value gives `es` without an error. With each throwing mode the app mounts, the selection works for the session and `es` applies at the next mount (Edge case 16). Unmount and fresh mount restores the Locale and still redirects guarded workflow screens (Req 28.7). Returning to the selector or restarting keeps the Locale (Req 28.8). The browser language never sets the initial Locale.
  - Req: 24.3, 24.4, 24.8, 24.9, 28.5, 28.7, 28.8, Edge cases 15, 16
  - Design: 14.10
  - Depends: 26.2
- [ ] 26.6 Real-browser check of the language selector
  - Files: `e2e/language.spec.ts`
  - Outcome: Playwright tests at 320, 375, 768, 1024 and 1440 px.
  - Acceptance: the selector is visible and reachable in at most two interactions, with no horizontal overflow and no overlap with other header controls with `pt-BR` labels, touch target at least 44 by 44 px below 768 px, switching changes visible text, `html[lang]` and the title within 100 ms (event to next frame), the choice survives a reload, a mid-workflow switch on New App-1 does not restart the simulation, route paths stay unchanged (no locale prefix or query).
  - Req: 24.7, 24.13, 24.14, 24.15, 24.19, 14.2
  - Design: 14.14, 24.5
  - Depends: 26.4, 26.5
- [ ] 26.7 Checkpoint: language selector
  - Acceptance: typecheck, lint, full `npm test`, `npm run build` and the Playwright suite (existing plus `language.spec.ts`) pass. The A20 test (a `storage` event changes nothing and cannot reset a workflow) passes.

### Phase 27. Dark theme tokens and component adaptation

Scope: `src/styles/globals.css`, `tailwind.config.ts`, and every component that still uses a fixed color. Tasks 27.1 and 27.2 can run in parallel with Phase 25. Dark values are proposals gated by the contrast tests.

- [ ] 27.1 Define the Light and Dark token sets and the contrast gate
  - Files: `src/styles/globals.css`, `tailwind.config.ts` (`darkMode: "class"`, semantic color mapping), the existing token contrast test from 4.1, `src/styles/__tests__/tokens.test.ts`
  - Outcome: `:root` (Light) and `.dark` define the same token names from design 23.5 (`--background`, `--surface`, `--card`, `--muted`, `--border`, `--border-strong`, `--text`, `--text-muted`, `--heading`, `--header-bg/fg`, `--primary/-foreground`, accent, `--success/warning/danger` and their subtle backgrounds, `--ring`, `--overlay`, diagram tokens). Tailwind maps semantic utilities to the variables.
  - Acceptance: a test parses `globals.css` (`?raw`) and asserts that both blocks define the same token names. The contrast test computes the declared pairs in both themes: text on background, surface, card and muted at least 4.5:1, muted text at least 4.5:1, primary foreground on primary, state color on its subtle background, header foreground on header background at least 4.5:1, strong border, focus ring and diagram strokes against their backgrounds at least 3:1. Failing pairs are corrected in the CSS, not in components. The existing Light assertions are kept.
  - Req: 13.5, 13.8, 13.10, 23.14, 23.15, 18.5
  - Design: 23.5, 14.11
  - Depends: 20.2
- [ ] 27.2 Add the token-usage guard and the theme test harness
  - Files: `src/test/tokenUsage.test.ts`, `eslint.config.js`, `src/test/renderWithProviders.tsx`, `src/test/colorSchemeMock.ts`
  - Outcome: a static test fails on hex colors, `rgb()`, `hsl()` literals and Tailwind palette utilities (`bg-white`, `text-slate-*`, `border-gray-*`, and similar) in `src/**/*.tsx` outside `src/styles/` and the generated-app stylesheet. Violations found at this point are recorded in an explicit allow-list with the task that removes each one (27.3 to 27.6), and the allow-list must be empty at 27.7. `renderWithProviders` accepts `theme` and `systemDark`.
  - Acceptance: the guard fails on a scratch component with `bg-white`. The allow-list lists every current violation with its removing task.
  - Req: 23.15, 13.5
  - Design: 14.11, 23.5
  - Depends: 27.1
- [ ] 27.3 Adapt the shell, navigation, cards, buttons, badges and focus ring
  - Files: `src/layouts/*`, `src/components/ui/{button,badge,card,separator,tabs}.tsx`, `src/components/layout/*`, `src/components/common/{PageHeading,LabeledValue,TruncatedText,IconButton}.tsx`
  - Outcome: components use semantic token classes only. The header and mobile sheet use `--header-bg/fg`. Selected and current states keep an icon or text indicator plus `aria-current`. The focus ring uses `--ring` with a 2 px offset on every focusable element, including on `--primary` buttons.
  - Acceptance: component tests in both themes (the `data-theme` attribute set by the harness) for default, hover, focus-visible, active, selected and disabled states, with the token-pair contrast test still green. The allow-list for these files is empty.
  - Req: 23.9, 23.14, 23.16, 13.10, 18.2
  - Design: 23.6
  - Depends: 27.2, 24.1
- [ ] 27.4 Adapt forms, tables and card lists
  - Files: `src/components/form/*`, `src/components/ui/{input,textarea,select,label}.tsx`, `src/features/modernization/components/{CatalogToolbar,CatalogFilters,LegacyAppCard,LegacyAppTable,SelectedAppSummary}.tsx`, `src/features/newapp/components/{CustomRequirementsForm,ListField,SourceSwitch,TemplateCard,TemplateGrid}.tsx`, `src/features/newapp/cost/{CostTable,CostCardList}.tsx`
  - Outcome: inputs, selects, labels, placeholders, counters, list fields, disabled and read-only states, error text, table headers, row separators, zebra rows, sticky first column background, totals row and highlight badge use tokens. Native controls follow `color-scheme`.
  - Acceptance: component tests in both themes for error, disabled and read-only states, placeholder and border token pairs (3:1 for control borders), sticky column background defined, the highlight is conveyed by text and icon. The allow-list for these files is empty.
  - Req: 23.9, 23.13, 23.14, 23.16, 12.4
  - Design: 23.6
  - Depends: 27.3, 24.6
- [ ] 27.5 Adapt alerts, state panels, skeletons, progress, dialogs, sheets and the scrim
  - Files: `src/components/ui/{alert,alert-dialog,dialog,sheet,progress,skeleton}.tsx`, `src/components/common/{StatePanel,Skeletons,ConfirmDialog,DisclaimerBanner}.tsx`, `src/components/simulation/*`, `src/layouts/{RedirectNotice,LeaveGuard}.tsx`, `src/features/newapp/components/GeneratedAppPanel.tsx` (blocked pop-up alert)
  - Outcome: subtle status backgrounds with state text and icon, progress track versus fill contrast, timeline icons, spinner with a static icon under reduced motion, skeleton base from `--muted`, `--overlay` scrim, dialog and sheet surfaces from `--card`.
  - Acceptance: component tests in both themes: every status is conveyed by icon and text, progress bar and track meet 3:1, reduced motion removes animation, dialog traps and returns focus with a visible ring on the overlay. The allow-list for these files is empty.
  - Req: 23.9, 23.14, 23.16, 23.18, 13.9, 17.1 to 17.3
  - Design: 23.6
  - Depends: 27.4, 24.2
- [ ] 27.6 Adapt the architecture diagram, the preview frame and the standalone screens
  - Files: `src/features/newapp/architecture/{ArchitectureDiagram,DiagramLegend,ServiceList,ConnectionList,connectionStyles}.ts*`, `src/features/newapp/components/AppPreview.tsx`, `src/layouts/StandaloneHeader.tsx`, `src/pages/{NotFoundPage,ErrorScreen}.tsx`
  - Outcome: SVG uses `currentColor` and `var(--diagram-*)` only, arrowheads and number badges stay visible, line styles (solid, dashed, dotted) and numbers remain the non-color cues. The preview frame (border, header bar, padding) uses Studio tokens, and the `iframe` element carries a class that sets `color-scheme: light` so the browser does not paint a dark canvas behind it. The iframe `srcdoc` and `sandbox="allow-scripts"` are not changed.
  - Acceptance: component tests in both themes: strokes use tokens and meet 3:1, legend and connection list distinguishable without color, the iframe class sets `color-scheme: light`, `sandbox` is unchanged and has no `allow-same-origin`, the not-found and error screens render with theme tokens. The allow-list is now empty.
  - Req: 23.9, 23.14, 23.16, 23.21, 11.8 to 11.10, 27.7, 10.21
  - Design: 22.4, 23.6, 24.6
  - Depends: 27.5, 24.7
- [ ] 27.7 Enforce token-only colors, native color scheme and instant theme change
  - Files: `src/test/tokenUsage.test.ts`, `src/styles/__tests__/themeMotion.test.ts`, `index.html`
  - Outcome: the token-usage allow-list must be empty (the test fails if any entry remains). A style test asserts that no rule animates `background-color` or `color` on `:root` or `body` for theme switches and that `html` declares a `color-scheme` per theme. `index.html` keeps `<meta name="color-scheme" content="light dark">`.
  - Acceptance: both tests pass. The theme test harness switches `data-theme` without any transition class present.
  - Req: 23.13, 23.15, 23.18
  - Design: 14.11, 23.2
  - Depends: 27.6
- [ ] 27.8 Real-browser contrast and visual check in the Dark theme
  - Files: `e2e/darkTheme.spec.ts`, `e2e/helpers.ts`, `package.json` (dev dependency `@axe-core/playwright`, already approved in D11)
  - Outcome: Playwright runs with `colorScheme: "dark"` (the System default resolves to Dark, so no selector is needed) for the 8 screens (6 workflow screens, not-found, error) at 320 and 1280 px, with `@axe-core/playwright` including `color-contrast`, and screenshot assertions for the component states of design 23.6 (focus by keyboard, hover, selected, disabled, error, loading skeleton with `page.clock` frozen, alert, dialog, sheet, table, diagram, preview frame) in `es` at 375 and 1280 px, Light and Dark.
  - Acceptance: zero axe violations in both themes. The preview iframe computed background is light and its `color-scheme` is light with Studio dark and OS dark. Screenshots are committed as the review baseline. No new dependency other than `@axe-core/playwright`.
  - Req: 23.9, 23.14, 23.21, 18.5, 20.15, 14.12
  - Design: 14.14, 23.6
  - Depends: 27.7
- [ ] 27.9 Checkpoint: dark theme
  - Acceptance: typecheck, lint, full `npm test`, `npm run build` and the Playwright suite pass. Light visual behavior is unchanged (Light screenshots reviewed against the previous baseline).

### Phase 28. Theme selector and initialization

- [ ] 28.1 Build `ThemeSelector`
  - Files: `src/components/common/ThemeSelector.tsx`, `src/content/locales/*/shell.ts` (labels)
  - Outcome: `fieldset` with a legend (accessible name in the Active_Locale) and three native radio inputs styled as a segmented control, each with an icon (`Sun`, `Moon`, `Monitor`) and a text label (Claro, Oscuro, Sistema in `es`). The selected option shows a check mark besides `checked`. It calls `setPreference` only and is never remounted by a change.
  - Acceptance: component tests: arrow keys move and select within the group, Space and Enter select, `aria-checked`/`checked` reflect the selection, the selected option has a check icon (not color alone), the accessible name and labels follow the locale, focus stays after selection, touch targets at least 44 by 44 px on mobile, no remount, axe clean in both themes.
  - Req: 23.1, 23.6, 23.7, 23.17, 18.9
  - Design: 23.7, D22
  - Depends: 27.9, 26.2
- [ ] 28.2 Add the selector to `PreferenceControls` and the theme announcement
  - Files: `src/components/common/PreferenceControls.tsx`, `src/app/providers/PreferenceAnnouncer.tsx`, `src/content/locales/*/a11y.ts`
  - Outcome: the theme selector appears in the header (from 1024 px), the menu sheet group (below 1024 px) and `StandaloneHeader`. The announcer sends one polite `a11y.themeChanged` message in the Active_Locale naming the selected preference, and for `system` the resolved theme. It also announces an OS-driven change of the resolved theme. Focus stays on the selector.
  - Acceptance: component tests: the selector exists on all 8 screens, reachable in at most two interactions on mobile, a user change and an OS change each announce once in the Active_Locale, the last pending message replaces earlier ones, the locale announcement of 26.3 still works, no layout overflow at 320 px with `pt-BR` labels.
  - Req: 23.6, 23.17, 23.19, 24.6
  - Design: 18.6, 24.3
  - Depends: 28.1, 26.3
- [ ] 28.3 Test theme behavior and workflow preservation
  - Files: `src/app/theme.behavior.test.tsx`
  - Outcome: integration tests with the real route table, `colorSchemeMock` and fake timers.
  - Acceptance: selecting each preference applies the Resolved_Theme before any timer advances and writes only `quantum-studio.theme`. The OS change updates `system` and not `light` or `dark`. With a running assessment and generation, a theme change keeps route, scroll position, form values, filters, selection and simulation state, leaves timers and `runAssessment`/`runGeneration` call counts unchanged and shows no confirmation dialog. Rapid alternating locale and theme changes leave the last choice, one simulation and no cancelled timers. Reduced-motion settings apply no transition.
  - Req: 23.3, 23.5, 23.8, 23.18, 23.20, 28.6, Edge cases 20, 21
  - Design: 14.9, 14.11
  - Depends: 28.2, 22.9
- [ ] 28.4 Verify initial theme without flash
  - Files: `src/preferences/__tests__/initialTheme.test.tsx`, `e2e/themeInit.spec.ts`
  - Outcome: verification of the single initialization path built in 20.4 to 20.6. Unit matrix: stored `light | dark | system | invalid | missing | throwing` × system `light | dark` (call `initializePreferences()`, assert attributes before any render). `bootstrapPreferences()` returns the published snapshot when it exists and delegates to `initializePreferences()` only when it does not, with no theme or DOM logic. Smoke test of the built pre-paint script. Playwright installs a `MutationObserver` with `addInitScript`, loads the page for each `colorScheme` and stored value, and records the first and the final theme.
  - Acceptance: the first recorded theme equals the final theme in every combination (no flash), before the application mounts. There is no second implementation of resolution or DOM application in `src/` (a source-scan test asserts that only `theme.ts` and `initialPreferences.ts` contain the resolution and `classList.toggle("dark"`). A blocked or absent pre-paint script (dev server and tests) still yields the same result with the first React render.
  - Req: 19.12, 23.2, 23.11, 23.12, 23.13, 28.5
  - Design: 23.3, 14.11
  - Depends: 28.2
- [ ] 28.5 Test theme persistence, storage fallback and the whole-app storage boundary
  - Files: `src/app/preferences.storage.test.tsx`
  - Outcome: tests with `storageFakes` for the Theme and a whole-app guard.
  - Acceptance: a stored theme is restored on reload. Invalid or unreadable values give `system`. With each throwing mode the selection works for the page session and `system` applies at the next mount (Edge case 16). The guard spies `Storage.prototype.setItem`, `removeItem` and `clear` and makes `sessionStorage`, `indexedDB`, `document.cookie` and `caches` throw if touched, runs journeys J1 to J3 with a language change and a theme change in each, and asserts that only the two allowed keys with allowed values were written. A `storage` event dispatch changes nothing and cannot reset a workflow (A20 remains unimplemented).
  - Req: 23.10, 23.11, 28.1 to 28.9, 20.24, A20 (pending)
  - Design: 14.10
  - Depends: 28.3
- [ ] 28.6 Real-browser check of the theme selector
  - Files: `e2e/theme.spec.ts`
  - Outcome: Playwright tests at 320, 375, 768, 1024 and 1440 px, with `colorScheme` light and dark and stored `light | dark | system`.
  - Acceptance: the selector is usable without horizontal overflow and without overlapping other header controls, touch targets at least 44 by 44 px below 768 px, the theme change takes effect within 100 ms (event to next frame), the choice survives a reload, `system` follows an emulated OS change without reload, native controls and scrollbars follow `color-scheme`, a theme change during a running simulation does not restart it.
  - Req: 23.5, 23.8, 23.13, 23.17, 23.20, 14.2
  - Design: 14.11, 14.14
  - Depends: 28.4, 28.5
- [ ] 28.7 Checkpoint: theme selector and initialization
  - Acceptance: typecheck, lint, full `npm test`, `npm run build` and the Playwright suite pass. `localStorage` holds only the two preference keys after a full run with both selectors used.

### Phase 29. Generated HTML localization

Scope: `src/domain/html/`, `src/mocks/data/blueprints/`, the generation reducer and service contract, and the New App-2 presentation. Generated-application dictionaries live in the lazy generator chunk (D19). Existing HTML security controls (escaping, CSP meta, no external resources, `sandbox="allow-scripts"`, `noopener`, Blob lifecycle) are preserved and re-tested in every locale.

- [ ] 29.1 Capture the Generation_Locale in workflow state
  - Files: `src/types/{state,newapp}.ts`, `src/state/{newAppReducer,simulationReducer,actions,initialState,selectors}.ts`, `src/hooks/useSimulationRunner.ts`, `src/features/newapp/pages/GenerationPage.tsx`
  - Outcome: `GenerationRequest` and `GeneratedApplication` carry `locale: Locale`. `GENERATION_START` carries the Active_Locale read from a ref at that moment and stores it as `newApp.generationLocale`. No other action writes it. `CANCEL`, `RESET` and a `CONFIRM_SOURCE` with a different `sourceKey` clear it. `GeneratedApplication.id` derives from `sourceKey`, the locale and the generator version. A21 isolation: this is the only writer, and no regenerate control or action is added.
  - Acceptance: reducer tests: capture at start, unchanged by `RETRY`, by a locale change on New App-1 and on New App-2, and by back navigation. Property test: `generation.status !== "idle"` implies `generationLocale !== null`. Restart clears it and the next generation captures its own locale. Existing reducer tests pass.
  - Req: 9.20, 16.10, 27.1, 27.2, 27.11, 28.3, A19, A21 (pending, no control)
  - Design: 22.1, 22.7, D26
  - Depends: 26.7, 22.9
- [ ] 29.2 Create the generated-application catalog structure and shared catalogs
  - Files: `src/mocks/data/blueprints/shared/generatedApp.{es,en,pt-BR}.ts`, `src/mocks/data/blueprints/shared/index.ts`, `src/domain/html/generatedAppCatalog.ts`
  - Outcome: typed text structure for the artifact (page chrome, the mock-application banner, navigation, buttons, search and filter text, validation and empty states, table text, the 12 business-domain labels, generic custom-blueprint labels), built on the same `createTranslator` core with its own catalog type and compile-time parity. Catalogs are in the generator chunk and are not imported by Studio code.
  - Acceptance: completeness, grammar and placeholder-parity tests (same helpers as 21.5) pass for the shared catalogs. A type-level test fails when a key is missing in `en` or `pt-BR`. A lint rule forbids imports of the generated-app catalogs from outside `domain/html` and `mocks/data/blueprints`.
  - Req: 27.3, 27.5, 24.11, 20.9
  - Design: 22.2, D19
  - Depends: 26.7, 21.8, 23.2
- [ ] 29.3 Split the first four blueprints into structure and per-locale text
  - Files: `src/mocks/data/blueprints/{crm,inventory,employees,expenses}/{structure.ts,text.es.ts,text.en.ts,text.pt-BR.ts}`, `src/mocks/data/blueprints/index.ts`
  - Outcome: `structure.ts` holds ids, view kinds, column ids and types, raw numbers and ISO dates, and text keys for synthetic rows. Per-locale text files hold titles, descriptions, KPI labels, column labels and synthetic row text. Existing views, interactions and data are preserved.
  - Acceptance: each blueprint builds in each locale with at least 3 views and one data-bound interaction, the three locales have the same keys (parity test), structure files contain no translatable text (guard test), existing blueprint tests pass in `es` with equivalent assertions.
  - Req: 10.3, 10.7, 10.8, 27.3, 27.5, 25.4
  - Design: 22.2
  - Depends: 29.2
- [ ] 29.4 Split the remaining four blueprints
  - Files: `src/mocks/data/blueprints/{salesDashboard,documents,projects,customerService}/*`
  - Outcome: same structure and acceptance as 29.3 for Sales Dashboard, Document Management, Project Management and Customer Service Portal.
  - Acceptance: same as 29.3. A test iterates `TemplateId` and fails if a template has no structure or no text in any locale. The Spanish-literal guard of 22.10 no longer needs the blueprint allow-list for these files.
  - Req: 10.3, 10.7, 10.8, 27.3, 27.5, 25.4
  - Design: 22.2
  - Depends: 29.3
- [ ] 29.5 Implement `localize` and a locale-aware `buildDocument`
  - Files: `src/domain/html/{localize,buildDocument,buildCustomBlueprint,blueprint,styles,generateApplicationHtml}.ts`
  - Outcome: `generateApplicationHtml({ source, locale })` loads the blueprint, resolves keys with `createTranslator(catalogs, locale)`, pre-formats static values with `createFormatters(locale)` and `timeZone: "UTC"`, and inserts user-entered text as plain text. `buildDocument` sets `<html lang="{locale}">`, UTF-8, a localized `<title>` built from the escaped name, and the localized mock-application banner. The custom blueprint uses the shared catalog and the localized label of a predefined business domain, and never translates user text. The stylesheet declares `<meta name="color-scheme" content="light">`, `:root { color-scheme: light }`, explicit page and surface backgrounds, and no `prefers-color-scheme` rule. The download filename stays `slug(name) + ".html"`.
  - Acceptance: per locale × (8 templates + custom): `lang` equals the locale, charset is UTF-8, visible text, accessible names, table headers, validation messages, the banner and the domain label come from that locale's catalog, no text of another locale (text nodes, attributes and dataset text are compared with text that exists only in another locale's catalogs, except user text, AWS names and technical identifiers), `color-scheme` is light, no `prefers-color-scheme`, no external reference (existing self-containment scan). Determinism: the same request twice is byte-identical, and the three locales differ for the same source (Req 27.10). Existing document-validity tests pass.
  - Req: 10.15, 10.16, 10.18, 20.9, 27.3 to 27.7, 27.10, 27.12
  - Design: 22.3, 22.4, 10.2
  - Depends: 29.4, 23.1
- [ ] 29.6 Localize the embedded runtime formatting
  - Files: `src/domain/html/runtimeScript.ts`, `src/domain/html/buildDocument.ts`
  - Outcome: the static runtime script receives `runtimeConfig` (Intl tag, grouping policy from the same `FOUR_DIGIT_GROUPING` constant, `UTC`) and renders sorting, filtering, new records and recomputed KPIs with `Intl`. Its strings come from the embedded dictionary slice of the Generation_Locale only. The single permitted `Intl` use outside `i18n/` is declared with an explicit lint disable and a comment (see 23.4).
  - Acceptance: each document is loaded in an isolated jsdom window with scripts enabled: dates, numbers, percentages and money rendered by the runtime equal `createFormatters(locale)` for sample values in each locale, view navigation, search, filter, sort and form submit still work, validation messages and empty states appear in the document locale, no `fetch`, `XMLHttpRequest`, `WebSocket`, external URL or `eval`-like construct is present.
  - Req: 26.8, 27.6, 10.4 to 10.8, 10.17
  - Design: 22.3, 21.5
  - Depends: 29.5
- [ ] 29.7 Pass the locale explicitly through the service contract and the New App flow
  - Files: `src/services/contracts/applicationGeneration.ts`, `src/services/mock/mockApplicationGenerationService.ts`, `src/features/newapp/hooks/useResultArtifacts.ts`, `src/features/newapp/pages/{GenerationPage,ResultPage}.tsx`
  - Outcome: `generateApplication({ source, locale })` takes the locale as an explicit input (the only locale-aware service method, Req 15.12). `ResultPage` requests the application with the stored `generationLocale`. The artifact resource is keyed by `sourceKey` and `locale`, and the request effect depends on those two only, so a Studio locale or theme change never triggers a request. A retry of a failed HTML request uses the stored `generationLocale`. The generator chunk is prefetched when New App-1 starts and loaded on demand if absent. Other service methods stay locale-neutral.
  - Acceptance: contract tests: `generateApplication` honors `locale`, other methods give deep-equal results under each Active_Locale, failure and abort still work. Hook tests: the effect does not re-run after a locale or theme change, retry reuses the stored locale. The dynamic-import lint rule (no static import of `generateApplicationHtml`) still passes. Spy test: `generateApplication` is called once.
  - Req: 15.12, 27.1, 27.2, 27.8, 10.19, Edge case 18
  - Design: 22.1, 22.3, 7.2
  - Depends: 29.1, 29.5
- [ ] 29.8 Show the artifact language and preserve language semantics on New App-2
  - Files: `src/features/newapp/pages/ResultPage.tsx`, `src/features/newapp/components/{GeneratedAppPanel,AppPreview}.tsx`, `src/content/locales/*/{newapp,a11y}.ts`
  - Outcome: New App-2 shows "language of the generated application" with the native name of `generationLocale`, resolved in the Active_Locale. Text derived from the artifact (name and description for templates, view titles) carries `lang={generationLocale}`. The preview iframe has the localized title `a11y.preview.title`. No regenerate control exists (A21). The new-tab, download and preview paths all read `GeneratedApplication.html` from state, with no later transformation.
  - Acceptance: component tests: the language row shows the native name of the Generation_Locale in each Active_Locale (for example generation `en` with Studio `pt-BR`), `lang` attributes are set on artifact-derived text, no regenerate or language-change control is rendered, the preview `srcdoc`, the Blob content and the download content are byte-identical.
  - Req: 27.8, 27.9, 18.8, A21 (pending, no control)
  - Design: 22.6, 22.7, 24.6
  - Depends: 29.7
- [ ] 29.9 Test retention across language and theme changes
  - Files: `src/app/generation.localeRetention.test.tsx`
  - Outcome: the retention journey of design 14.13.
  - Acceptance: start generation in `en`, switch to `pt-BR` while running, inject a failure, retry, complete, switch to `es`. `generateApplication` is called once with `locale: "en"`, `generationLocale` is `en`, and the Blob content, the preview `srcdoc` and the downloaded content are byte-identical with `lang="en"`. Switching theme and locale on New App-2 causes no request and the HTML is unchanged. Restart clears the locale and a new generation in `pt-BR` captures `pt-BR`. A custom name written in Spanish stays unchanged in the Studio and in the artifact in `en` (Edge case 19).
  - Req: 27.1, 27.2, 27.8, 27.11, 28.3, Edge cases 18, 19
  - Design: 14.13, 22.1
  - Depends: 29.8, 28.3
- [ ] 29.10 Test HTML security, user text and chunking in every locale
  - Files: `src/domain/html/__tests__/localizedSecurity.test.ts`, `scripts/securityScan.mjs` (extended), `src/test/selfContained.ts`
  - Outcome: the existing security tests run for each locale: escaping of `<script>`, quotes, ampersand, backtick, `</script>`, U+2028 and U+2029 in every custom field, no inline handlers built from user data, CSP meta present, no `http:`, `https:`, `//`, `url(`, `@import`, `fetch`, `XMLHttpRequest`, `WebSocket`, `<link>`, `<img src>` or `<script src>`. The build check confirms that the generator chunk contains the generated-app catalogs of all three locales and that the main bundle contains none of their text.
  - Acceptance: property tests: no raw injected markup for arbitrary strings in each locale and output determinism per locale. Names with `<script>`, `&`, quotes and a Spanish sentence appear unchanged and escaped in all three locales (Edge cases 6, 19, 22). The security scan passes on `src` and `dist`.
  - Req: 8.20, 10.4, 10.5, 10.17, 20.9, 20.16, 27.5, 27.12, Edge cases 6, 22
  - Design: 22.5, 9.4, 14.13
  - Depends: 29.5, 29.6
- [ ] 29.11 Real-browser check of generated applications in each locale and theme
  - Files: `e2e/generatedLocale.spec.ts`
  - Outcome: Playwright journeys for a template and for custom requirements in `es`, `en` and `pt-BR`, with Studio Light and Dark and OS `colorScheme` light and dark, using `?velocidad=`.
  - Acceptance: the new tab, the downloaded file opened as a file and the preview iframe each show a light computed background and `color-scheme: light`, `<html lang>` equals the Generation_Locale, view navigation and search work, the tab has no access to the Studio window (`opener` null), a download produces an HTML file, a language or theme switch on New App-2 leaves the artifact content unchanged, and the New App-2 language row names the artifact language.
  - Req: 27.3 to 27.8, 10.10, 10.11, 10.14, 20.14, 20.23, Edge case 18
  - Design: 14.13, 22.4
  - Depends: 29.9, 28.6
- [ ] 29.12 Checkpoint: generated HTML localization
  - Acceptance: typecheck, lint, full `npm test`, `npm run build`, the security scan and the Playwright suite pass. No Spanish literal remains in `domain/html`, `mocks/data/blueprints` structure files or services. The lazy generator chunk still loads only on demand.

### Phase 30. Accessibility, regression and final validation

- [ ] 30.1 Create the longest-text fixtures and the 320 px layout matrix
  - Files: `src/test/localeFixtures.ts`, `e2e/localeLayout.spec.ts`
  - Outcome: fixtures with the longest translated legacy application name and description, button and table-header labels and validation messages of each locale. Playwright runs the 8 screens (6 workflow screens, not-found, error) for 3 locales × 2 themes at 320, 768 and 1024 px.
  - Acceptance: no horizontal overflow, no clipped or overlapping text at 320 px, full text available where truncation is used (Edge cases 8, 23), tap targets at least 44 px on mobile, selectors never overlap other header controls, the diagram, cost table and catalog follow the Mobile, Tablet and Desktop variants of Req 20.13 with the longest text.
  - Req: 14.13, 24.20, 23.17, 20.13, 20.23, Edge case 23
  - Design: 14.14, 24.5
  - Depends: 28.7, 29.12
- [ ] 30.2 Accessibility pass in all locales and both themes
  - Files: `src/test/a11y.matrix.test.tsx`, `e2e/a11y.spec.ts`
  - Outcome: `vitest-axe` on all screens in the loaded, loading, empty and error states in each locale and theme (structure, ARIA, `lang`, names). `@axe-core/playwright` with `color-contrast` on the 8 screens at 320 and 1280 px in each locale and theme. Manual keyboard review checklist from design 13.7, extended to both selectors.
  - Acceptance: zero axe violations in every combination. Distinct document titles per screen and locale. Accessible names and announcements are in the Active_Locale. Focus moves to the `h1` on each route change and stays on the selector on a preference change. The token contrast test (27.1) is still green.
  - Req: 18.1 to 18.9, 20.15, 23.14, 24.14, 24.15
  - Design: 14.14, 24.1 to 24.4
  - Depends: 30.1
- [ ] 30.3 Regression journeys J1 to J4 in every locale and theme
  - Files: `src/app/*.journey.test.tsx` (parameterized by locale and theme), `src/test/journeys.ts`
  - Outcome: the existing journeys J1 (Modernization), J2 (New App from a template), J3 (New App from custom requirements) and J4 (failure and retry) run for each of `es`, `en` and `pt-BR`, and J1 to J3 for Light and Dark. Existing assertions are kept. Spanish-literal and `ServiceError.message` assertions were already moved to keys and codes in earlier tasks.
  - Acceptance: every journey passes in every combination. J2 asserts the Blob open once and revoke after 30 s, no region labeled Chile and both disclaimers visible in each locale. J3 asserts the escaped text in the Studio and in the generated HTML in each locale. J4 asserts human-readable errors in the Active_Locale and retry from the failed step.
  - Req: 20.2, 20.3, 20.6, 20.7, 20.8, 20.12, 20.25, 29.1 to 29.4, 29.7
  - Design: 14.6, 14.14
  - Depends: 29.12, 28.7
- [ ] 30.4 Real-browser end-to-end regression in every locale
  - Files: `e2e/modernization.spec.ts`, `e2e/newapp.spec.ts`, `e2e/failures.spec.ts`, `e2e/responsive.spec.ts` (parameterized by locale)
  - Outcome: the existing e2e journeys, failure injection and responsive matrix run for `es`, `en` and `pt-BR` (the locale is stored in `localStorage` by `addInitScript`) and for Light and Dark at 375 and 1280 px.
  - Acceptance: all existing e2e assertions pass in every locale. Chromium runs the full matrix. Firefox and WebKit run the smoke journeys (as in 16.4) in one non-Spanish locale and Dark. First render of the selector stays under 3 s on Fast 4G and interactions without service calls stay under 100 ms (the existing performance spec).
  - Req: 14.2, 19.1, 19.2, 19.3, 20.13, 20.25, 29.1 to 29.3, 29.6
  - Design: 14.14
  - Depends: 30.3
- [ ] 30.5 Add the preferences and generation-locale documentation
  - Files: `README.md`, `.kiro/specs/ai-application-studio/tasks.md` (implementation notes only)
  - Outcome: README sections for the language and theme preferences (keys, values, defaults, persistence boundary), the dictionary and translation workflow (adding a key, parity, the translation-status test, wording review), the A17, A18, A20, A21, A22 and A24 status and isolation points, the Generation_Locale behavior, the pre-paint script, and the Amplify note (optional CSP `script-src 'self'`, no deployment performed).
  - Acceptance: documentation reviewed. No deployment performed and no AWS resource changed. Any deployment needs separate confirmation.
  - Req: 19.4, 19.7, 21.4
  - Design: 15, 0.1
  - Depends: 30.4
- [ ] 30.6 Extend the requirements traceability table
  - Files: `README.md` (traceability table)
  - Outcome: a table mapping each Req 20 criterion 17 to 25 and each edge case 15 to 23 to a named test file or a documented manual check, in the same format as the existing Req 20 table.
  - Acceptance: no new criterion or edge case without a test or a documented manual check.
  - Req: 20.17 to 20.25, Edge cases 15 to 23, 21.4
  - Design: 14.8 to 14.14
  - Depends: 30.4
- [ ] 30.7 Run the final quality gates from a clean install
  - Files: none
  - Outcome: `npm ci`, then `npm run typecheck`, `npm run lint`, `npm test` (full Vitest suite including `*.test-d.ts`), `npm run test:e2e` (full Playwright suite on Chromium, Firefox and WebKit), `npm run build` and `npm run scan:security` in order, in a clean copy of the working tree (as done in 19.1, so the running dev servers are untouched).
  - Acceptance: zero type errors, zero lint errors, all unit, component, property, accessibility, integration and e2e tests pass, the build succeeds, the security scan is clean (no secrets, no external hosts, no storage use outside `preferences/`). Counts are recorded in the implementation notes.
  - Req: 1.12, 19.8, 29.8
  - Design: 15
  - Depends: 30.2, 30.3, 30.4
- [ ] 30.8 Validate the production build output and bundle layout
  - Files: `scripts/*` (bundle report), README size budget
  - Outcome: `npm run preview` serves `dist` and a script inspects it.
  - Acceptance: the three Studio dictionaries are in the main bundle and switching locale makes no network request (a Playwright network assertion). The generated-app catalogs are only in the generator chunk and the initial load does not contain the generator. The pre-paint script is a separate same-origin classic script before the stylesheet and `dist/index.html` has no inline script. No external URL or secret in `dist`, no `console.error` during the journeys. Route chunks remain separate. The size budget in the README is updated with the new numbers.
  - Req: 24.5, 19.4, 19.5, 19.6, 19.7, 19.12, R3
  - Design: 15, D19, D20
  - Depends: 30.7
- [ ] 30.9 Verify completeness of the three locales, the three themes, both workflows and generated HTML
  - Files: `src/test/release.verification.test.ts`, `e2e/releaseVerification.spec.ts`, evidence recorded in the implementation notes
  - Outcome: one final verification run with explicit evidence: (a) all three locales complete (completeness, grammar, static-reference and translation-status tests, and a walk of all 8 screens in each locale that fails on any visible raw key or on text left in another locale), (b) Light, Dark and System themes (the three preferences, the OS change for System, the pre-paint no-flash recording), (c) both workflows end to end (J1 and J2/J3) in every locale, (d) generated HTML for a template and for custom requirements in `es`, `en` and `pt-BR` with `lang`, light scheme, escaping and byte-identical preview, new tab and download.
  - Acceptance: all four checks pass and the evidence (test names and counts) is recorded in this file. Any failure is fixed in the owning task before this task is marked complete.
  - Req: 23, 24, 25, 26, 27, 28, 29
  - Design: 14.8 to 14.14
  - Depends: 30.7, 30.8
- [ ] 30.10 Record the pending decisions and the wording review status
  - Files: `.kiro/specs/ai-application-studio/tasks.md` (implementation notes only)
  - Outcome: a short record of the status of A17, A18, A20, A21, A22 and A24 at release time (decided or still provisional) and of the human wording review of `en` and `pt-BR`. No behavior changes in this task. If a decision arrived, the single isolation point listed in the table above is the only place to edit, and the affected test table is updated in the same change.
  - Acceptance: the record is present. Any still-provisional item is stated as provisional in the README and in the release notes.
  - Req: 24.11, 26.3, 28.9, 12.6 to 12.10
  - Design: 0.1, 17
  - Depends: 30.9
- [ ] 30.11 Final checkpoint: Theme and Multilingual Enhancement
  - Acceptance: tasks 20.1 to 30.10 are complete, every acceptance check above passed, and nothing was deployed.

### Requirements coverage matrix (Requirements 23 to 29 and modified criteria)

| Requirement | Tasks |
|-------------|-------|
| 23 Theme management | 20.1, 20.2, 20.4 to 20.6, 20.8, 27.1 to 27.8, 28.1 to 28.6, 29.5 |
| 24 Multilingual support | 20.1, 20.3, 20.7, 21.1 to 21.8, 24.1 to 24.9, 25.1 to 25.7, 26.1 to 26.7, 30.1, 30.9 |
| 25 Locale-neutral contracts | 21.3, 22.1 to 22.10, 24.4 |
| 26 Locale-aware formatting | 23.1 to 23.5, 29.5, 29.6 |
| 27 Generated application localization and theme independence | 27.6, 29.1 to 29.12 |
| 28 Persistence boundaries | 20.3, 20.9, 26.5, 28.3, 28.5, 29.9 |
| 29 Backward compatibility and regression | 20.9, 22.1 to 22.2, 24.8, 30.3, 30.4, 30.7 |
| 5.18, 5.19, 9.18, 9.19 (simulation messages, language change) | 22.3, 22.4, 22.9, 26.4 |
| 9.20, 10.15, 10.16, 10.22 (generation locale and artifact) | 29.1, 29.5, 29.7, 29.8 |
| 8.21 to 8.23 (validation codes, locale change in the form) | 22.2, 26.4 |
| 11.18, 12.19, 12.20 (architecture and cost descriptors) | 22.6, 22.7, 23.3 |
| 13.5, 13.9, 13.10, 14.13, 18.5, 18.7 to 18.9 | 27.1 to 27.8, 26.2, 28.1, 30.1, 30.2 |
| 15.12, 16.9, 16.10, 19.9, 19.12 | 22.10, 29.7, 20.9, 29.1, 20.5, 28.4 |
| 20.17 to 20.25 (test scope) | 28.3 to 28.5 (20.17), 26.4 to 26.6 (20.18), 21.5, 25.5 (20.19), 22.10 (20.20), 22.9 (20.21), 23.1 to 23.3 (20.22), 29.5 to 29.11 (20.23), 28.5 (20.24), 30.3, 30.4 (20.25), 27.8 and 30.2 (20.15) |
| 22.5 (types) | 20.1, 21.3, 22.1 |

### Risks and items that may need clarification

1. **Classic pre-paint script (20.5).** Vite emits ES modules, a blocking classic script needs an IIFE output. The approach (small Vite plugin or post-build IIFE bundle of `prepaint.ts`) must be chosen before 20.5. Both keep a single implementation.
2. **Seeded dictionary values (Phases 22 to 25).** `en` and `pt-BR` hold `es` text between the phase that adds a key and Phase 25. The app is not releasable in `en` or `pt-BR` until 25.6 passes. The language selector is only exposed in Phase 26, after the translations exist.
3. **Test migration volume.** Phases 22 and 24 touch many existing tests that assert Spanish text or `ServiceError.message` (Req 29.7). Each task lists the module whose tests move. A review of the number of changed assertions is recommended after 22.1 and 24.1 to calibrate effort.
4. **A18 can change Spanish output.** Under the provisional "always grouped" policy, four-digit numbers in `es` display a separator. If A18 is decided differently, only the `FOUR_DIGIT_GROUPING` constant and one expected-value table change (23.1).
5. **Provisional wording (A17, A24, D-R7).** `en` and `pt-BR` wording and the regional-alternative text are provisional until reviewed by a fluent reader. 30.10 records the status. This plan does not treat them as approved.
6. **New dev dependency.** `@axe-core/playwright` is added in 27.8. It is already listed in design D11 and 15, and it is dev only. No other dependency is added (D16, D25).
7. **Task size.** Tasks 24.4, 29.5 and 30.9 are the largest. If a review shows they exceed one focused execution, split them along the sub-areas named in their Outcome, without changing dependencies.
8. **Playwright runtime.** The 3 locales × 2 themes × 8 screens matrix (30.1, 30.2) increases e2e time. Chromium runs the full matrix, and Firefox and WebKit run the smoke journeys (30.4).

## Assumptions to confirm

| ID | Item | Assumption used in this plan |
|----|------|------------------------------|
| A1 | Req 19.9 says English is the default language. The introduction, ambiguity A12 and the project guidelines require Spanish. | The whole UI is Spanish. Requirement 19.9 should be amended to say Spanish. |
| A2 | Req 12.6 and 12.7 give the region labels in English. | The exact labels are rendered from `content/es.ts` as defined in design 12.3, keeping "São Paulo (sa-east-1)" and "US East N. Virginia (us-east-1)" unchanged. Confirm whether the suffix "regional alternative for Chile" is shown in Spanish. |
| A3 | Req 20.13 requires automated responsive tests. jsdom cannot evaluate media queries (risk R14). | Playwright is used for real-browser responsive checks. Component tests use a `matchMedia` stub. |
| A4 | Req 5.9 and 9.10 require navigation "within 2 seconds". | Default delay is 1500 ms (decision D13). |
| A5 | Risk R6: price direction. | São Paulo is more expensive than N. Virginia in the mock data (decision D8). The cheaper-region label then points to N. Virginia in the default case. Confirm. |
| A6 | Req 10.21 makes the in-page preview conditional. | The sandboxed preview is enabled and lazy loaded. |
| A7 | Req 19.3 names the browsers. | Chromium, Firefox and WebKit are covered through Playwright engines. Real iOS Safari and Android Chrome devices are not tested and the limit is documented. |

## Review notes: changes from the previous plan

| Finding in v1 | Change in v2 |
|---------------|--------------|
| Design system, shell, routing, state and shared UI were mixed in one phase, and the shared simulation components lived inside the Modernization phase while New App depended on them. | Design system is Phase 4. The simulation runtime is Phase 12 and is used by both workflows. The routing skeleton is Phase 11. |
| HTML builder, architecture rules and cost calculation were all in one "domain" phase, and the diagram and cost UI came only at the end. | HTML (Phase 6), architecture (Phase 7) and cost (Phase 8) are separate modules, each with logic, UI and its own tests, and with lint rules preventing cross-imports. |
| Contracts were defined but no suite proved that mocks conform to them. | Reusable contract suite (2.7) run against every mock (9.8). |
| Phase ordering note said New App could start after Phase 7 in one place and after Phase 8 in another, and 12.1 depended on Modernization tasks. | One dependency table. Phases 14 and 15 share only Phases 4, 11 and 12. |
| Responsive validation happened only in Phase 15 and 16. | Real-browser checks after the shell (11.6), selector (13.2) and each feature group (14.8, 15.10), then the full matrix (16.2, 18.3). |
| Playwright was installed late. | Installed and smoke tested in Phase 1. |
| Several tasks were large (HTML builder, 8 blueprints, form, cost components, journey tests) and many had no explicit acceptance line. | Split into smaller units. Every task has Outcome, Acceptance, Req and Depends. |
| The static guard for external URLs and secrets was optional. | Mandatory (16.5, 19.2). |
| Requirements 19.2, 19.3, 16.7 and 16.8 had no explicit task. | Covered by 16.3, 16.4 and 10.4, 17.5. |
| Requirement 19.9 conflicts with the Spanish UI rule. | Listed as assumption A1. |
| Typo "equirements.md" and a stray blank bullet in the old file. | Removed. |

## Requirements coverage matrix

| Requirement | Tasks |
|-------------|-------|
| 1 Technology and architecture | 1.1 to 1.8, 2.1 to 2.6, 9.7, 9.8, 11.4, 19.1 |
| 2 Scenario selection | 2.8, 11.1, 13.1, 13.2 |
| 3 Navigation and restart | 4.7, 11.1 to 11.5, 14.3, 14.4, 14.6, 15.4, 15.5, 15.8, 17.5 |
| 4 Legacy catalog | 2.2, 5.1, 9.3, 9.4, 10.2, 14.1 to 14.3 |
| 5 Assessment simulation | 4.6, 5.4, 9.2, 9.4, 12.1, 12.2, 14.4 |
| 6 Report placeholder | 3.2, 9.6, 14.5, 14.6 |
| 7 Template selection | 9.3, 10.3, 15.1, 15.4 |
| 8 Custom form | 5.2, 6.3, 10.3, 15.2, 15.3, 17.3 |
| 9 Generation simulation | 4.6, 5.4, 9.2, 9.5, 12.1, 12.2, 15.5 |
| 10 Generated application | 6.1 to 6.7, 9.5, 15.6 to 15.8, 18.2 |
| 11 AWS architecture | 7.1 to 7.8, 9.5, 15.8 |
| 12 Cost comparison | 2.8, 8.1 to 8.7, 9.6, 15.8 |
| 13 Visual design | 1.3, 4.1, 4.2, 4.3 |
| 14 Responsive | 4.7, 4.8, 11.6, 13.2, 14.8, 15.10, 16.2, 18.3 |
| 15 Mock services | 2.6, 2.7, 9.1 to 9.8 |
| 16 State management | 10.1 to 10.4, 17.5 |
| 17 Error, loading, success | 4.3, 4.5, 11.2, 12.1, 17.4 |
| 18 Accessibility | 4.2 to 4.7, 11.6, 16.1 |
| 19 Non-functional | 1.1, 1.3, 11.1, 16.3 to 16.5, 19.1 to 19.5 |
| 20 Testing scope | 20.1: 9.8. 20.2: 11.5, 17.5. 20.3: 14.7, 15.9. 20.4: 5.1, 14.2. 20.5: 5.2, 15.3. 20.6: 17.1, 18.1. 20.7: 17.2, 17.3, 18.2. 20.8: 17.4, 18.4. 20.9: 6.6. 20.10: 7.5. 20.11: 8.2, 8.3. 20.12: 8.4, 17.2. 20.13: 18.3. 20.14: 15.6, 18.2. 20.15: 16.1. 20.16: 3.3, 5.1, 8.3, 10.1, 10.3 |
| 21 Specification scope | Process requirement. This file is the tasks phase deliverable. Approval is checked in 19.6 |
| 22 Data structures | 2.1 to 2.6 |
| Edge cases 1, 2 | 5.1 |
| Edge case 3 | 10.2, 14.1, 14.2 |
| Edge case 4 | 12.1, 14.3, 15.4 |
| Edge case 5 | 15.6 |
| Edge case 6 | 6.3, 17.3 |
| Edge case 7 | 5.2 |
| Edge case 8 | 4.2, 14.2 |
| Edge case 9 | 12.1, 17.5 |
| Edge case 10 | 10.3, 15.4, 17.3 |
| Edge case 11 | 11.2, 17.5 |
| Edge case 12 | 9.2, 10.1, 12.1 |
| Edge cases 13, 14 | 8.2 |

## Decision impact

| If this changes | Tasks affected |
|-----------------|----------------|
| D1 service grouping | 2.6, 9.4 to 9.7 |
| D3 or D4 state and router | 10.x, 11.x |
| D5 artifacts timing | 9.5, 15.5, 15.8 |
| D6 diagram approach | 7.4, 7.6 |
| D8 cost model or price direction | 8.1, 8.2, 8.4, 8.5 |
| D9 Blob strategy | 15.6, 15.7 |
| D10 failure injection | 9.7, 18.4, 19.5 |
| D11 dependencies (Playwright, vitest-axe, fast-check) | 1.6, 1.7, 18.x, property tests in Phases 3, 5, 6, 7, 8, 10 |
| D12 content lists | 7.2, 9.3, 6.4, 6.5 |
| D13 auto-navigation | 12.1, 14.4, 15.5 |


