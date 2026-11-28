# Design Document: Quantum Studio

Status: **DRAFT for approval**. Phase: design. Requirements baseline: `requirements.md` (Requirements 1 to 29).
Per Requirement 21.5 this document contains no application code. TypeScript interfaces appear only as the data and service contracts required by Requirements 21.2 and 22.

Spanish (`es`) is the canonical, default and fallback UI language. English (`en`) and Brazilian Portuguese (`pt-BR`) are also supported, together with the Light, Dark and System themes (Requirements 23 to 29). Every Spanish string quoted in sections 1 to 17 is the canonical `es` value of a message key. The `en` and `pt-BR` values live in the catalogs (section 19). Sections 18 to 24 hold the cross-cutting architecture for Requirements 23 to 29, and sections 1 to 17 point to them where they change. Section numbers 1 to 17 are unchanged so existing references keep working.

---

## 0. Decisions that need your approval

Each item has a recommendation. The design below assumes every recommendation is accepted. Please approve or change each one before the tasks phase.

| ID | Decision | Recommendation | Alternative and trade-off |
|----|----------|----------------|---------------------------|
| D1 | **Service modules.** Requirements list 7 Mock_Services, you asked for 4 modules. | 4 modules: `modernizationService` (catalog + assessment), `applicationGenerationService` (templates + generation job + HTML + architecture), `reportService` (report metadata), `costEstimationService`. Each module is composed of small interfaces (one per Mock_Service) so Req 1.9 and 15.1 still hold. | 7 separate modules: finer replacement granularity, more wiring. |
| D2 | **Language (resolved by Requirements 23 to 29; supersedes the earlier Spanish-only decision).** The UI supports `es` (default and fallback), `en` and `pt-BR`. | Scenario titles use dictionary keys whose three values are currently the product names "Quantum App Modernization" and "Quantum Solution Development" (A24 pending, section 0.1). Region names and codes are never translated. The regional-alternative wording and the disclaimers are dictionary keys (A17 pending, section 12.3). | Hard-code the product names outside the dictionary: flipping A24 later would need a code change. |
| D3 | **State management.** | React Context + `useReducer`, one reducer per workflow, provider mounted above the router. No Redux/Zustand. The active scenario is derived from the URL, not stored. | Zustand: less boilerplate, extra dependency, not needed for two small reducers. |
| D4 | **Router type.** | Data router (`createBrowserRouter`) for route-level `lazy` (Req 19.5), `errorElement` (Req 17.4) and `useBlocker` (confirm before leaving a running simulation). | `<BrowserRouter>` + manual lazy: no blocker support. |
| D5 | **When HTML and architecture are produced (ambiguity A16).** | The generation job (10 steps) is narrative only. HTML, architecture and cost are requested by New App-2 on mount, with loading, error and retry states (Req 10.19, 10.20), and cached in workflow state. | Produce them inside steps 9 and 10: New App-2 is instant but the job contract carries large payloads and Req 10.19/10.20 become unreachable. |
| D6 | **Architecture diagram rendering (A7).** | Custom SVG on ≥768 px using a deterministic layered layout function; stacked vertical flow with connection list below 768 px. No diagram library. | React Flow / Mermaid: faster to draw, large dependency, harder to make accessible and testable. |
| D7 | **Responsive strategy.** | CSS (Tailwind) for spacing and simple reflow. A `useBreakpoint` hook (matchMedia) to choose structurally different renderings (catalog cards vs table, cost cards vs table, diagram variants), so only one is in the DOM. | CSS-only (`hidden lg:block`): duplicates DOM, duplicate text for screen readers and tests. |
| D8 | **Cost model (R6, A10).** Money as integer cents. Usage profile fixed per template and shown read-only. Mock prices seeded so São Paulo is generally more expensive than N. Virginia, which is realistic. | As stated. The "equal totals" case is covered by tests that inject price tables. Locale-aware money text from one formatter (section 21), e.g. `1.234,56 USD` in `es` and `pt-BR`, `1,234.56 USD` in `en`. | Editable usage profile (adds form, state and tests). A mock where São Paulo is cheaper (misleading). |
| D9 | **Blob tab opening.** | Call `window.open(url, "_blank")` synchronously in the click handler, then set `opener = null` on the returned window. `null` return means blocked (the `noopener` feature always returns `null`, so it cannot detect blocking). Generated HTML carries a restrictive CSP `<meta>`. Blob URLs revoked after 30 s (configurable). In-page preview uses `<iframe sandbox="allow-scripts" srcdoc>` mounted only when the user expands it. | Anchor `target=_blank rel=noopener`: cannot detect blocking, cannot show the fallback. |
| D10 | **Failure injection for demos and tests (Req 15.4).** | `MockServiceConfig.failures`. In the app it is read once at start-up from URL query `?fallo=evaluacion:5` or `?fallo=generacion:10` (one-shot: fails once, succeeds on retry) and `?velocidad=2`. No visible UI. | A visible "demo panel": discoverable but adds UI and a11y surface. |
| D11 | **Dependencies** (section 15). Runtime: react, react-dom, react-router-dom, lucide-react, shadcn/ui peers (Radix primitives, class-variance-authority, clsx, tailwind-merge). Dev: Vitest, Testing Library, jsdom, user-event, jest-dom, **fast-check** (Req 20.16), **vitest-axe** (Req 20.15), **Playwright** (responsive tests, risk R14), **@axe-core/playwright** (computed color contrast in both themes, which jsdom cannot evaluate; dev only). | As stated. No form, diagram, state, date, i18n, theme, or font library (D16, D25). System font stack. | Skip Playwright: Req 20.13 cannot be verified for CSS layout. |
| D12 | **Content needed from you** (A15, missing item 10, 11): business-domain list, Template-to-services mapping, legacy catalog size. | Proposed in sections 8.3, 11.2 and 6.3 (15 legacy apps). | Provide your own lists. |
| D13 | **Auto-navigation vs back button (Req 5.9, edge case 9, R13).** | Auto-navigate (default 1500 ms, configurable) only when completion happens during the current visit to the screen. Arriving at a completed simulation shows the completion state with a "Continuar" button and does not re-run. Completion is announced through the live region. | Always auto-navigate: back button becomes unusable. |
| D14 | **Catalog filtering location.** | Service returns the full list; search and filters run client-side in a pure function. Filters are single-select per field. | Server-style query in the service: pagination-ready (R10) but the demo list is 15 items. Contract allows adding it later without UI change because filtering stays behind one hook. |
| D15 | **Leaving selector reset mechanism.** | Reset is requested with router state (`navigate("/", { state: { reset: scenario } })`) and executed by the selector page. This avoids a race where route guards redirect before navigation completes. Selecting a scenario also resets that workflow. | Reset before navigating: guards can redirect away from "/". |
| D16 | **Localization mechanism.** | A small typed translator in `src/i18n/` (pure TypeScript) over built-in `Intl`. Keys, parameters and plural shapes derive from the canonical `es` dictionary, so a missing key or a wrong parameter fails type-check. No i18n or date library. The same core serves React and the HTML generator. | `i18next` or `react-intl`: mature plural and ICU support, but add a runtime dependency, need extra plumbing for typed keys and parameters, and are React-bound while the generator needs the same core outside React. |
| D17 | **Provider order and contexts.** | `LocaleProvider` > `ThemeProvider` > `LiveAnnouncerProvider` > `ServicesProvider` > `StudioStateProvider` > router (section 18.1). Locale and theme are separate contexts so a theme change does not re-render every translated component. | One `PreferencesProvider`: fewer files, but every theme change re-renders all translation consumers. |
| D18 | **Locale-neutral messages.** | `MessageDescriptor { key, params }` and `ServiceError { code, params }` below the presentation layer. State stores descriptors and components resolve them at render (section 20). | Resolve text in reducers or services: simpler, but violates Req 25.1 and freezes text in the old locale. |
| D19 | **Two kinds of dictionaries: scope of the startup-loading requirement.** | **Quantum Studio interface dictionaries** (`content/locales/{es,en,pt-BR}`): all three load at application startup, in the main bundle. Switching language needs no extra dictionary, no lazy load and no network request (Req 24.5). **Generated-application dictionaries** (page chrome, validation text, domain labels, blueprint and synthetic-data text of the generated HTML): they belong to the HTML-generation capability, may stay in the lazy-loaded generator chunk, and must be available whenever generation is requested (section 22.2). The startup-loading requirement applies to the first kind only, so keeping the second kind in the generator chunk does not violate it. No product behavior changes. | Put the generated-application dictionaries in the main bundle too: not required by Req 24.5, and it adds the text of 9 blueprints in 3 locales to the first load. |
| D20 | **Theme initialization: one authoritative implementation.** | One TypeScript module, `src/preferences/initialPreferences.ts`, exports `initializePreferences()`. It reads the stored preferences (guarded), resolves `system` with `resolveTheme`, and applies the DOM theme and `lang` with `applyThemeToDocument`. A tiny entry `prepaint.ts` only calls it. The build emits that entry as a separate same-origin classic script, loaded blocking in `<head>`, so the theme is applied before first paint. `bootstrapPreferences()` does not re-implement anything: it hands the result to React. `ThemeProvider` owns changes after initialization and reuses the same `resolveTheme` and `applyThemeToDocument` (section 23.3). | Hand-written `public/preferences-init.js` next to a TypeScript copy: two implementations that must be kept in parity. Inline script with a CSP hash: no extra file, but couples the build to the Amplify CSP header. |
| D21 | **Storage keys and values.** | Two keys, `quantum-studio.theme` and `quantum-studio.locale`, holding plain enumerated strings (no JSON), read through a guarded `PreferencesStore` (section 18.3). | One JSON key: single read, but the pre-paint script would need parsing and schema validation. |
| D22 | **Selector controls.** | Theme: native radio group (`fieldset`, three radios with icon and text). Language: native `<select>` with `lang` on each `<option>`. No new dependency, native keyboard handling and mobile pickers. | shadcn/Radix `Select` or `DropdownMenu`: visual consistency, but more jsdom test friction and another Radix package. |
| D23 | **Money text.** | Digits from `Intl.NumberFormat` with exactly two decimals and the grouping policy of `i18n/formatters` (provisionally `always`, pending A18), then a no-break space and `USD`, in the same position in every Locale. | `currencyDisplay: "code"`: symbol position and spacing vary by Locale and ICU version, which makes tests brittle. |
| D24 | **Locale-independent domain rules.** | Duplicate detection uses `normalize("NFC").toLowerCase()` instead of `toLocaleLowerCase("es")`. Trait detection for custom requirements uses the `es`, `en` and `pt-BR` keyword lists together (sections 8.3 and 11.1). Results never depend on the Active_Locale (Req 25.11). | Locale-aware rules: results vary with the UI language. |
| D25 | **Theme mechanism.** | CSS custom properties per theme on `:root` and `.dark`. One function sets `html.dark`, `html[data-theme]` and `color-scheme` together. Tailwind `darkMode: "class"`. Components use token classes only (section 23). | `prefers-color-scheme` media queries only: cannot express an explicit user override. |
| D26 | **Generation locale capture.** | The reducer action that starts a generation carries the Active_Locale and stores it once. Retry, back navigation and preference changes never modify it (section 22.1). | Read the Active_Locale when New App-2 requests the HTML: breaks Req 27.2. |

### 0.1 Pending product decisions and how the design isolates them

These assumptions are **not approved**. Each has a safe default taken from `requirements.md` and one isolated place to change. The design does not treat any of them as decided.

| ID | Pending decision | Safe default in this design | Isolation point | Effect of a different decision |
|----|------------------|-----------------------------|-----------------|--------------------------------|
| A17 | Exact `es` and `pt-BR` wording of "regional alternative for Chile" and the disclaimers | `es`: "alternativa regional para Chile". `pt-BR`: "alternativa regional para o Chile". `en` wording is provisional. Disclaimers use the current `es` text and provisional translations. | Keys `cost.regionalAlternative` and `cost.notice.*` in the `cost` dictionary of each Locale (section 12.3). Region name and code (`São Paulo (sa-east-1)`) are not part of the keys. | Edit three dictionary entries and the tests that import them. No code change. |
| A18 | Thousands separator for four-digit numbers in Spanish | **Provisional planning default, not an approved decision:** always grouped, in every Locale (the working assumption of Req 26.3). The final behavior depends on A18. | One configuration point, `FOUR_DIGIT_GROUPING`, in `i18n/formatters` (section 21.3), mapped to the `Intl` `useGrouping` option. Components and dictionaries never contain grouping logic, so no component or dictionary changes with the decision. | Change the constant (or switch to the `Intl` default) and one test table. |
| A20 | Preference sync across open tabs | No sync. | `PreferencesStore.subscribe` exists but the default implementation registers nothing (section 18.5). | A `storage`-event adapter would call `setLocale` or `setPreference` only. Workflow state is never touched. |
| A21 | Regenerating the application in another language | No control. New App-2 only shows the Generation_Locale. | `generationLocale` is written by one action, and `generateApplication` takes the locale as an explicit input (section 22.7). | A new action and button would be added. Existing contracts do not change. |
| A22 | Whether catalog search matches only the displayed language | Matches the text displayed in the Active_Locale (Req 24.22). | `CatalogSearchStrategy` in `useLegacyCatalog` (section 19.9). | Swap the strategy to index all three Locales. The filter function does not change. |
| A24 | Whether the two scenario titles stay untranslated | Dictionary keys `scenarios.*.title` hold the product names in all three Locales. | Those two keys per Locale. | Edit the dictionary values. No code change. The completeness test accepts identical text across Locales. |

Where a default above is called "provisional", it is a planning value that lets design and tasks proceed. It is not an approved product decision, and the final behavior depends on the pending decision.

A19 (Generation_Locale stays fixed across retries and later Studio language changes) and A23 (technology and version names are not translated) follow the approved decisions already recorded in `requirements.md` (Req 27.2 and 24.13).

---

## 1. Architecture overview

### 1.1 Principles

1. Frontend only. No backend, database, authentication or real AWS call. All "AWS" data is mock data.
2. Dependency direction is one way: `pages → components → hooks → (state, services contracts) ← mock implementations ← mock data`. `domain` is pure TypeScript and is used by every layer.
3. UI depends on interfaces only. Mock implementations are wired at one registration point (`createMockServices`).
4. Pure logic (reducers, validation, filtering, cost math, architecture rules, HTML building, escaping) lives in `domain/` and is unit and property tested.
5. Side effects (timers, abort, window.open, Blob URLs) live in services and in a few focused hooks.
6. Locale and theme are presentation concerns. Services, domain logic and workflow state hold identifiers, raw values and message descriptors, never resolved text (Req 25). The only locale-aware service input is the Generation_Locale given to HTML generation (Req 15.12).
7. User preferences (locale and theme) are the only data written to browser storage, and only `preferences/` touches storage (Req 28).

### 1.2 Layers

```mermaid
flowchart TD
  Pages[pages/ route screens] --> Comp[components/ presentational + feature components]
  Pages --> Layouts[layouts/ shell, header, nav, step indicator]
  Comp --> Hooks[hooks/ useCatalog, useSimulationRunner, useBreakpoint ...]
  Pages --> Hooks
  Hooks --> State[state/ workflow reducers + providers]
  Hooks --> Contracts[services/contracts interfaces]
  Registry[services/registry createMockServices] --> Contracts
  Registry --> MockImpl[services/mock implementations]
  MockImpl --> MockData[mocks/data datasets]
  Domain[domain/ pure logic] -.used by.-> State
  Domain -.used by.-> MockImpl
  Domain -.used by.-> Comp
  Types[types/ shared interfaces] -.used by.-> Domain
```

Enforcement (Req 1.10): an ESLint `no-restricted-imports` rule forbids imports of `@/mocks/**` and `@/services/mock/**` from `pages`, `components`, `layouts`, `hooks` and `state`. Only `services/registry` and `main.tsx` may import mock implementations. A test asserts the rule through `eslint` programmatic check in CI (optional) or through a dependency-cruiser-free grep test over file paths.

Additional enforcement for Requirements 23 to 29 (details in sections 18 to 23):
- `i18n/` core and `domain/` import no React. `services/`, `domain/` and `mocks/` import nothing from `content/locales/**` except the generated-application catalogs inside the HTML-generator chunk.
- Components and hooks never import dictionaries directly. Only `i18n/catalogs.ts` and tests import `content/locales/**`.
- `Intl.*`, `toLocale*String` and `localeCompare` calls are allowed only under `i18n/` (formatting is centralized).
- `localStorage`, `sessionStorage`, `indexedDB`, `document.cookie` and `caches` are forbidden outside `preferences/`, and only `localStorage` is used there.
- Raw colors (hex, `rgb()`, `hsl()`, Tailwind palette utilities such as `bg-white` or `text-slate-600`) are forbidden outside `styles/` and the generated-application stylesheet.
- A guard test fails on Spanish diacritics or Spanish sentences in string literals under `services/`, `domain/` and `mocks/` (AWS and region names are allow-listed).

### 1.3 Runtime composition

```
main.tsx
 ├─ bootstrapPreferences()                 // sync, before render: returns the snapshot of initializePreferences() (no theme or DOM logic)
 └─ <StrictMode>
     └─ <LocaleProvider store initial>          // Active_Locale, translator, formatters, <html lang>
         └─ <ThemeProvider store initial>       // preference, Resolved_Theme, OS listener, <html> theme attributes
             └─ <LiveAnnouncerProvider>         // visually hidden polite/assertive regions
                 └─ <ServicesProvider services={createMockServices(readDemoConfig(location))}>
                     └─ <StudioStateProvider>   // modernization + newApp reducers (no preferences inside)
                         ├─ <PreferenceAnnouncer/>   // renders null; announces locale/theme changes
                         └─ <RouterProvider router={router}/>
                              └─ AppShell (route element, errorElement = ErrorScreen)
                                   ├─ Header (+ MobileNav sheet, LanguageSelector, ThemeSelector)
                                   ├─ <main> (Outlet) with route focus manager
                                   └─ Footer (disclaimer line)
                         ErrorScreen and NotFoundPage render their own StandaloneHeader with the same selectors.
```

Providers sit above the router, so workflow state survives route changes and is lost only on reload (Req 16.7) or an explicit reset. Locale and theme providers are the outermost app providers so that the router, `errorElement`, not-found screen, navigation, feature pages, shared components and live-region announcements can all use translations, formatters and the theme. Changing a preference re-renders consumers but never remounts the tree (no `key={locale}` anywhere), so route, form values, dialogs, scroll and simulations are unaffected (Req 16.10, 24.18, 28.6). Responsibilities and public hooks are in section 18. Two browser tabs run two independent module instances (Req 16.8).

---

## 2. Project structure

```
ai-application-studio/
├─ index.html
├─ vite.config.ts · tsconfig.json (strict) · tailwind.config.ts · components.json · eslint.config.js
├─ playwright.config.ts
├─ public/                         # favicon only; no third-party assets (the pre-paint script is built from `src/preferences/prepaint.ts`, section 23.3)
└─ src/
   ├─ main.tsx
   ├─ app/
   │  ├─ router.tsx                # route table, lazy routes, handles (title, scenario, stepIndex)
   │  ├─ routes.ts                 # ROUTES constants and path builders
   │  ├─ providers/                # LocaleProvider, ThemeProvider, LiveAnnouncerProvider, ServicesProvider,
   │  │                            # StudioStateProvider, PreferenceAnnouncer; bootstrapPreferences.ts
   │  └─ demoConfig.ts             # parses ?fallo= and ?velocidad=, builds MockServiceConfig
   ├─ layouts/
   │  ├─ AppShell.tsx · Header.tsx · StandaloneHeader.tsx · MobileNav.tsx · Footer.tsx · SkipLink.tsx
   │  ├─ WorkflowLayout.tsx        # step indicator + back-to-start control + redirect notice
   │  └─ StepIndicator.tsx
   ├─ pages/                       # cross-workflow screens only
   │  └─ ScenarioSelectorPage.tsx · NotFoundPage.tsx · ErrorScreen.tsx · PlaceholderPage.tsx (removed when 14/15 land)
   ├─ features/                    # feature-based modules; one per workflow, no imports between them
   │  ├─ modernization/
   │  │  ├─ pages/                 # LegacySelectionPage · AssessmentPage · ReportPage
   │  │  ├─ components/            # CatalogToolbar, CatalogFilters, LegacyAppCard, LegacyAppTable,
   │  │  │                         # SelectedAppSummary, ReportSummary, ReportMetadataList, ReportPlaceholder
   │  │  └─ hooks/                 # useLegacyCatalog, useAssessmentRunner
   │  └─ newapp/
   │     ├─ pages/                 # AppSourcePage · GenerationPage · ResultPage
   │     ├─ components/            # SourceSwitch, TemplateGrid, TemplateCard, CustomRequirementsForm,
   │     │                         # ListField, GeneratedAppPanel, AppPreview
   │     ├─ architecture/          # ArchitectureSection, ArchitectureDiagram (svg + stacked),
   │     │                         # ServiceList, ConnectionList, DiagramLegend
   │     ├─ cost/                  # CostComparisonSection, CostTable, CostCardList, UsageProfileSummary,
   │     │                         # CostSummaryBanner, RegionNotice
   │     └─ hooks/                 # useTemplates, useCustomRequirementsForm, useGeneratedAppLauncher, useGenerationRunner
   ├─ components/                  # shared presentational components (no workflow knowledge)
   │  ├─ ui/                       # shadcn/ui generated components, only those the design requires
   │  ├─ common/                   # PageHeading, StatePanel (loading/error/empty/success), Skeletons,
   │  │                            # ConfirmDialog, DisclaimerBanner, LabeledValue, TruncatedText, IconByKey,
   │  │                            # Field, CharCounter, TextInput, TextArea, SelectField,
   │  │                            # LanguageSelector, ThemeSelector, PreferenceControls (section 23.7)
   │  ├─ layout/                   # PageContainer, Section, Hero, ScenarioCard
   │  └─ simulation/               # ProgressTimeline, ProgressSummary, ActivityMessage, SimulationErrorPanel, CompletionPanel
   ├─ hooks/
   │  ├─ useServices.ts · useAsyncResource.ts · useSimulationRunner.ts   # shared by both workflows
   │  ├─ useBreakpoint.ts · useReducedMotion.ts · useDocumentTitle.ts · useRouteFocus.ts
   │  ├─ useAnnounce.ts · useWorkflowNavigation.ts · useLeaveGuard.ts
   │  ├─ useLocale.ts · useT.ts · useFormatters.ts · useTheme.ts     # thin accessors over the two providers (section 18.2)
   ├─ state/
   │  ├─ studioState.tsx           # providers + hooks useModernizationState / useNewAppState
   │  ├─ modernizationReducer.ts · newAppReducer.ts · simulationReducer.ts
   │  └─ actions.ts · initialState.ts · selectors.ts
   ├─ domain/                      # pure, framework-free
   │  ├─ catalog/filterLegacyApplications.ts
   │  ├─ validation/ customRequirementsRules.ts · validateCustomRequirements.ts · normalize.ts
   │  ├─ architecture/ deriveTraits.ts · selectServices.ts · buildConnections.ts · layoutDiagram.ts
   │  ├─ cost/ calculateCostComparison.ts · money.ts
   │  ├─ html/ escapeHtml.ts · serializeJsonForScript.ts · buildDocument.ts · blueprint.ts · runtimeScript.ts · styles.ts · generateApplicationHtml.ts (lazy entry point)
   │  ├─ source/ sourceKey.ts
   │  └─ steps/ assessmentSteps.ts · generationSteps.ts
   ├─ services/
   │  ├─ contracts/                # interfaces only (section 7)
   │  │  ├─ common.ts · modernization.ts · applicationGeneration.ts · report.ts · costEstimation.ts · index.ts
   │  ├─ mock/                     # implementations, import mocks/data
   │  │  ├─ mockModernizationService.ts · mockApplicationGenerationService.ts
   │  │  ├─ mockReportService.ts · mockCostEstimationService.ts
   │  │  └─ infra/ delay.ts · seededRandom.ts · failureInjector.ts · jobRunner.ts · errors.ts
   │  └─ registry.ts               # createMockServices(config): Services  (single registration point)
   ├─ mocks/data/                  # legacyApplications.ts · templates.ts · awsServiceCatalog.ts ·
   │                               # pricing.ts · activityMessages.ts · blueprints/{crm,inventory,...,custom}.ts
   ├─ types/                       # domain types (section 6), i18n.ts (Locale, MessageDescriptor, ValidationIssue,
   │                               # ThemePreference, ResolvedTheme, UserPreferences); re-exported from types/index.ts
   ├─ i18n/                        # framework-free localization core (sections 19 and 21): locales.ts, keys.ts, messages.ts,
   │                               # translator.ts (interpolation, plurals, fallback), descriptor.ts (msg()), errors.ts,
   │                               # formatters.ts (createFormatters), catalogs.ts (the only importer of content/locales)
   ├─ preferences/                 # PreferencesStore, guarded storage access, validation, constants (section 18.3)
   ├─ content/
   │  └─ locales/{es,en,pt-BR}/    # typed dictionaries per domain: common, shell, scenarios, modernization, newapp,
   │                               # workflow, activity, errors, architecture, cost, a11y (section 19.2); es is canonical
   ├─ utils/                       # slugify, cn(), assertNever, blobUrlRegistry (no formatting helpers: see i18n/)
   ├─ styles/                      # globals.css (light and dark tokens as CSS variables), tailwind layers
   └─ test/                        # setup.ts, renderWithProviders.tsx, createTestServices.ts, matchMediaMock.ts,
                                   # colorSchemeMock.ts, storageFakes.ts, localeFixtures.ts, fixtures
```

Notes:
- Components receive data by props or through hooks. No component imports from `mocks/` or `services/mock/`.
- Dependency rules (enforced by ESLint, task 1.5): `features/modernization` and `features/newapp` never import from each other. `components/` never imports from `features/`. `domain/html`, `domain/architecture` and `domain/cost` never import from each other or from React. `pages/`, `features/`, `components/`, `layouts/`, `hooks/` and `state/` never import from `mocks/` or `services/mock/`. `domain/html` is loaded only by dynamic `import()`.
- shadcn/ui components are installed only when a design component needs them. Installing a component that no screen uses yet is allowed while its consumer task is pending.
- All Studio copy lives in typed dictionaries under `content/locales/<locale>/` and is resolved through `i18n/` (decision D16, section 19). No i18n library. Tests import the `es` dictionary for exact-string assertions (Req 12.6, 12.9, 12.10), and the other Locales through the same typed accessors.
- Text of the generated application lives in separate generated-app catalogs next to the blueprints (`mocks/data/blueprints/**`, section 22.2), not in `content/locales/`.
- `mocks/data/` modules hold stable ids, raw numbers, ISO dates and message keys or descriptors. They hold no Spanish text (Req 25.4). `mocks/data/activityMessages.ts` now holds activity descriptors.
- Lucide icons are mapped from string keys (`iconKey`) in `components/common/IconByKey.tsx`. Data modules stay free of React.

---

## 3. Navigation and routing

### 3.1 Route table (Req 2.5, 3.6)

| Screen | Path | Guard (requires) | Redirect target |
|--------|------|------------------|-----------------|
| Scenario_Selector | `/` | none | |
| Modernization-0 | `/modernizacion/aplicaciones` | none | |
| Modernization-1 | `/modernizacion/evaluacion` | `selectedApplication` | Modernization-0 |
| Modernization-2 | `/modernizacion/informe` | `assessment.status === completed` | Modernization-0 |
| New App-0 | `/nueva-app/origen` | none | |
| New App-1 | `/nueva-app/generacion` | `source` | New App-0 |
| New App-2 | `/nueva-app/resultado` | `generation.status === completed` | New App-0 |
| Not found | `*` | none | link to `/` |

Per Req 5.14, 9.14, 6.9 and edge case 11, the redirect target is always the first screen of the workflow. Req 3.7 says "previous valid screen"; the stricter first-screen rule is a subset of it and matches the edge cases.

All screen routes use route-level `lazy()` (Req 19.5). The HTML generator and blueprints are loaded with a dynamic `import()` from the mock implementation (risk R3).

### 3.2 Guards and redirect message

`<WorkflowGuard requires={selector} redirectTo={path} reason={messageKey}>` wraps guarded screens. When the predicate fails it renders `<Navigate replace state={{ redirectReason }}>`. `WorkflowLayout` reads `location.state.redirectReason` and shows a dismissible `Alert` (role `status`) such as "Volviste al inicio del flujo porque no hay una aplicación seleccionada." (the `es` value of the message key, Req 3.7). The router state stores the message key, not text, so the notice follows a locale change. A page reload clears memory state, so every reload of a guarded screen ends on screen 0 (Req 5.17, 9.17, edge case 11).

### 3.3 Leaving, returning and restarting

- Header control "Volver al inicio" and the mobile menu entry call `useWorkflowNavigation().returnToSelector()`.
- If a simulation is `running`, `useLeaveGuard` (React Router `useBlocker`) opens `ConfirmDialog` ("¿Cancelar la simulación en curso?"). Confirm proceeds, cancel stays. This covers header links and the browser back button (Req 3.4, 3.9).
- Navigation to `/` from the controls passes `state: { reset: scenario }`. `ScenarioSelectorPage` dispatches `RESET` for that workflow in an effect and clears the router state (decision D15). Req 3.2 and 3.5 are satisfied; Req 3.3 is satisfied because the running screen unmounts and its runner aborts the job (section 5.5).
- Picking a scenario on the selector dispatches `RESET` for that workflow, then navigates (Req 16.3).
- Restart on Modernization-2 and New App-2 is the same `returnToSelector({ reset })` without a confirm (no simulation is running).
- Browser back and forward render whatever the state allows: guards decide. Back from a completed simulation screen does not rerun it (edge case 9, decision D13).

### 3.4 Focus and titles (Req 18.6, 18.7)

Route `handle` carries `{ titleKey, scenario, stepIndex }`, where `titleKey` is a `MessageKey`. `useDocumentTitle` sets `"<t(titleKey)> · Quantum Studio"` and depends on the translator, so the title updates immediately when the Locale changes without a route change (Req 24.15). Not-found and error screens have their own title keys. `useRouteFocus` focuses the page `h1` (`tabIndex=-1`) after every location change, except when only the hash changes. It depends on the location key only, never on the Locale or theme, so a preference change does not move focus away from the selector (Req 23.19, 24.16). A skip link targets `#contenido-principal`.

---

## 4. State management (Req 16)

### 4.1 Choice

`React Context + useReducer`. Two providers' worth of state in one `StudioStateProvider`:

- `modernization` slice and `newApp` slice, each with its own reducer and its own context (so a change in one slice does not re-render consumers of the other).
- Dispatch contexts are separate from state contexts for stable references.
- Only data that must survive navigation lives here. Transient UI state (open sheet, expanded preview, field `touched`) stays local to components.

| Required state | Where | Notes |
|----------------|-------|-------|
| Selected scenario | URL (derived by `useActiveScenario()` from the route `handle`) | Single source of truth, deep links and back/forward work. |
| Selected legacy application | `modernization.selectedApplication` | Retained when filters hide it (Req 4.18). |
| Catalog filters | `modernization.filters` | Survive navigation back to screen 0. |
| Analysis progress | `modernization.assessment` (`SimulationState`) | Reducer enforced transitions. |
| Report metadata | `modernization.report` (`AsyncResource`) | Cached after first load. |
| Selected template | `newApp.selectedTemplateId` | |
| Custom requirements | `newApp.customDraft` (raw draft) | Preserved when switching to template (Req 7.4, 8.16). |
| Active source mode | `newApp.mode: "template" \| "custom"` | One active source (Req 7.7). |
| Chosen source | `newApp.source` | Set on "Generar" (Req 7.6, 8.14). |
| Generation progress | `newApp.generation` (`SimulationState`) | |
| Generated HTML | `newApp.artifacts.application` (`AsyncResource<GeneratedApplication>`) | HTML string kept in state. Blob URL is not state (section 9). |
| Proposed AWS architecture | `newApp.artifacts.architecture` (`AsyncResource<ArchitectureDefinition>`) | |
| Cost estimates | `newApp.artifacts.costComparison` (`AsyncResource<CostComparison>`) | |
| Generation_Locale | `newApp.generationLocale` | Written once when generation starts, cleared with the rest of the workflow (section 22.1). |
| Active_Locale, Theme_Preference | **Not here.** `LocaleProvider` and `ThemeProvider` (section 18). | Keeps Req 16.10 true by construction: preference changes cannot touch workflow slices. |

### 4.2 State shapes

```ts
type AsyncStatus = "idle" | "loading" | "success" | "error";
interface AsyncResource<T> { status: AsyncStatus; data: T | null; error: ServiceError | null; }

type SimulationStatus = "idle" | "running" | "completed" | "failed";

interface SimulationState<TStepId extends string, TResult> {
  runId: number;                       // increments on every START/RETRY; stale events are ignored
  status: SimulationStatus;
  steps: StepProgress<TStepId>[];      // all steps, in order
  currentStepIndex: number;            // -1 when idle
  percent: number;                     // 0..100 integer
  activityMessage: MessageDescriptor | null;   // locale-neutral, resolved at render (section 20)
  error: ServiceError | null;          // set when status === "failed"
  result: TResult | null;              // set when status === "completed"
}

interface ModernizationState {
  filters: CatalogFilters;
  selectedApplication: LegacyApplication | null;
  assessment: SimulationState<AssessmentStepId, AssessmentResult>;
  report: AsyncResource<ReportMetadata>;
}

interface NewAppState {
  mode: SourceMode;                    // "template" | "custom"
  selectedTemplateId: TemplateId | null;
  customDraft: CustomRequirementsDraft;
  source: ApplicationSource | null;
  generation: SimulationState<GenerationStepId, GenerationResult>;
  generationLocale: Locale | null;     // Generation_Locale. Invariant: generation.status !== "idle" implies non-null
  artifacts: {
    application: AsyncResource<GeneratedApplication>;
    architecture: AsyncResource<ArchitectureDefinition>;
    costComparison: AsyncResource<CostComparison>;
  };
}
```

### 4.3 Reducers (pure, Req 16.4, 16.5)

`simulationReducer` is generic and shared by both workflows.

| Action | Valid from | Effect |
|--------|-----------|--------|
| `START {runId, stepIds}` | `idle` | `running`, all steps `pending`, step 0 not yet started, percent 0 |
| `STEP_STARTED {runId, stepId, activityMessage, percent}` | `running`, step is `pending` and previous steps are `completed` | step → `in-progress`, set message |
| `ACTIVITY {runId, stepId, activityMessage, percent}` | `running`, step is `in-progress` | update message and percent (percent never decreases) |
| `STEP_COMPLETED {runId, stepId, percent}` | `running`, step is `in-progress` | step → `completed` |
| `STEP_FAILED {runId, stepId, error}` | `running`, step is `in-progress` | step → `failed`, status `failed`, keep error |
| `COMPLETE {runId, result}` | `running`, all steps `completed` | status `completed`, percent 100, store result |
| `RETRY {runId}` | `failed` | failed step → `pending`, status `running`, completed steps untouched (edge case 12) |
| `CANCEL` | `running` or `failed` | back to initial `idle` state, partial progress discarded (Req 5.15, 9.15) |
| `RESET` | any | initial state |

Any action that is invalid for the current state, or carries a stale `runId`, returns the **same state object** (no change, no throw). Property tests assert this (section 14.5).

`modernizationReducer` adds: `SET_FILTERS`, `CLEAR_FILTERS`, `SELECT_APPLICATION` (replaces previous, clears assessment and report when the application id changes), `REPORT_*` (async resource actions), plus delegated `ASSESSMENT_*` simulation actions.

`newAppReducer` adds: `SET_MODE`, `SELECT_TEMPLATE`, `UPDATE_DRAFT`, `CONFIRM_SOURCE` (sets `source`; if `sourceKey` differs from the previous one, clears generation and artifacts, edge case 10), `ARTIFACT_*` async actions, plus delegated `GENERATION_*`. `GENERATION_START` carries `locale: Locale` and, only when the generation is `idle`, stores it in `generationLocale`. `RETRY` and every other action leave it unchanged. `CANCEL`, `RESET` and a `CONFIRM_SOURCE` with a different `sourceKey` clear it (Req 27.2, 27.11). No preference action exists in either reducer.

### 4.4 Selectors

`selectCanStartAssessment`, `selectFilteredApplications`, `selectIsSelectedHidden`, `selectCanStartGeneration` (template selected, or custom draft valid), `selectActiveSourceLabel`, `selectIsRunning`. Selectors are pure and unit tested.

---

## 5. Simulation runtime

### 5.1 Job contract

A simulation is an asynchronous job. The service reports step events through a callback and resolves with the result (or rejects with `ServiceError`). A real backend could map polling or streaming onto the same events (risk R10).

```ts
type StepEvent<TStepId extends string> =
  | { type: "step-started";   runId: number; stepId: TStepId; stepIndex: number; activityMessage: MessageDescriptor; percent: number }
  | { type: "activity";       runId: number; stepId: TStepId; activityMessage: MessageDescriptor; percent: number }
  | { type: "step-completed"; runId: number; stepId: TStepId; stepIndex: number; percent: number }
  | { type: "step-failed";    runId: number; stepId: TStepId; stepIndex: number; error: ServiceError };
```

### 5.2 Mock job runner (`services/mock/infra/jobRunner.ts`)

- Total duration is configurable (`assessmentDurationMs` default 30 000, `generationDurationMs` default 38 000; both inside the ranges of Req 5.10 and 9.11). Each step receives a share by fixed weights.
- Each step emits `step-started`, at least one `activity` (Req 5.6, 9.6), then `step-completed`. The next step starts only after the previous completes (Req 5.8, 9.8).
- Activity messages are descriptors defined in `mocks/data/activityMessages.ts`: a message key per step and sequence position plus `params: { name }` where `name` is the raw application or source name (user-entered text for custom sources). They always include the step context (Req 5.5, 9.5). The sequence is chosen by step and position only, never by time or Locale, so the order is identical in every Locale (Req 25.9). The runner never receives a Locale.
- Uses `setTimeout` through `delay(ms, signal)`, so Vitest fake timers drive it (Req 15.11). Abort rejects with `ABORTED` and clears timers.
- `resumeFromStepIndex` skips already-completed steps (Req 5.13, 9.13).
- `failureInjector` can fail a given `stepId` once or always (`mode: "once" | "always"`), plus a global `failAll` for service-level errors.

### 5.3 `useSimulationRunner` (shared by Assessment and Generation pages)

Responsibilities:
1. On mount, if state is `idle` and the guard passes, start (increment `runId`, dispatch `START`, call the service with an `AbortController`).
2. Forward each `StepEvent` to the reducer, stamped with `runId`.
3. On resolve dispatch `COMPLETE`. On reject (non-abort) dispatch the error through `STEP_FAILED` if not already received.
4. `retry()` dispatches `RETRY` and calls the service with `resumeFromStepIndex = failedIndex`.
5. On unmount, abort the controller and dispatch `CANCEL` if still `running`. Completed simulations are left as they are.
6. Start guard: a `useRef` holding the active `runId` makes start idempotent. React StrictMode runs effect, cleanup, effect: cleanup aborts and cancels, the second effect starts a fresh run (risk R8, edge case 4).
7. Exposes `isRunning` so start buttons and the retry button are disabled while an action is in progress (Req 17.6).
8. Posts announcements through `useAnnounce` on step change, completion and error. Announcements are descriptors resolved at the moment they are sent with the latest translator (read from a ref).
9. Locale independence: the runner's effects have no dependency on the translator, the Locale or the theme. The Active_Locale is read from a ref once, at start, and only for `GENERATION_START` (section 22.1). Announcements are triggered by reducer transitions (new `runId`, step id or status), never by text, so a Locale change does not re-announce earlier progress (Req 25.9). A test asserts that `runAssessment` and `runGeneration` are called once and that `vi.getTimerCount()` is unchanged by a Locale switch.

### 5.4 Completion and auto-navigation (decision D13)

The runner exposes `justCompleted` (true only if the transition `running → completed` occurred in this mount). The page renders a success panel and, when `justCompleted`, navigates after `completionRedirectMs` (default 1500 ms, always < 2000 ms, Req 5.9, 9.10). A "Continuar" button is always shown. The navigation timer is cleared on unmount.

### 5.5 Cancellation summary

| Event | Behavior |
|-------|----------|
| Leaving screen while running | Confirm via blocker. On confirm, unmount aborts, `CANCEL` resets simulation slice. |
| Header "Volver al inicio" | Same, plus reset on selector. |
| Reload | State lost, guard redirects to screen 0. |
| Failure | Timers stopped by the job. UI shows error panel with "Reintentar" and "Volver". |

---

## 6. Data model (Req 22)

All types are in `src/types`. Enumerations are string-literal unions. Dates are ISO 8601 strings in state and services, formatted only at presentation.

### 6.1 Shared

```ts
type StepStatus = "pending" | "in-progress" | "completed" | "failed";
interface StepProgress<TStepId extends string> { id: TStepId; index: number; status: StepStatus; }

type ServiceErrorCode =
  | "SIMULATED_FAILURE" | "NETWORK" | "TIMEOUT" | "NOT_FOUND" | "VALIDATION" | "ABORTED" | "UNKNOWN";

interface ServiceError {
  code: ServiceErrorCode;     // stable contract value, never translated (Req 24.13)
  params?: MessageParams;     // raw serializable values, never formatted text (Req 25.3, 25.5)
  retryable: boolean;
  stepId?: string;            // set for job failures
}                             // no human-readable message: the presentation layer resolves `errors.service.<code>`

// i18n contract types (src/types/i18n.ts, details in sections 19 and 20)
type Locale = "es" | "en" | "pt-BR";
type MessageParamValue = string | number | boolean | null;       // ISO 8601 strings for dates, integers for cents
type MessageParams = Readonly<Record<string, MessageParamValue>>;
interface MessageDescriptor { key: MessageKey; params?: MessageParams; }
type ThemePreference = "light" | "dark" | "system";
type ResolvedTheme = "light" | "dark";
interface UserPreferences { theme: ThemePreference; locale: Locale; }
type ValidationCode =
  | "required" | "too-short" | "too-long" | "duplicate" | "empty-item" | "too-few-items" | "too-many-items";
interface ValidationIssue {
  field: string;                       // field path, e.g. "name" or "objectives[2]"
  code: ValidationCode;
  params?: MessageParams;              // e.g. { min: 3, max: 60, actual: 2 }
}

type ScenarioId = "modernization" | "new-app";
```

### 6.2 Modernization

```ts
type LegacyTechnology =
  | "cobol-zos" | "java8-spring" | "oracle-forms" | "vb6-sqlserver" | "dotnet35" | "php5-mysql";
type Complexity = "low" | "medium" | "high" | "very-high";
type BusinessCriticality = "low" | "medium" | "high" | "mission-critical";

interface LegacyApplication {
  id: string;
  nameKey: MessageKey;              // translated in all Locales (Req 24.10), e.g. modernization.catalog.apps.<id>.name
  descriptionKey: MessageKey;
  technology: LegacyTechnology;     // technology ID. Its display name, e.g. "COBOL / IBM z/OS", is a technical
                                    // name in domain/catalog/technologyLabels.ts and is never translated (Req 24.13, A23)
  version: string;                  // e.g. "4.2", never translated
  ageYears: number;                 // years since first production release (A3)
  complexity: Complexity;
  criticality: BusinessCriticality;
}

interface CatalogFilters {
  search: string;                               // raw input; trimmed and lowercased when applied
  technology: LegacyTechnology | null;
  complexity: Complexity | null;
  criticality: BusinessCriticality | null;
}

type AssessmentStepId =
  | "read-source-code" | "read-documentation" | "understand-architecture" | "evaluate-dependencies"
  | "evaluate-rules" | "identify-technical-debt" | "generate-recommendations" | "generate-report";

type AssessmentStep = StepProgress<AssessmentStepId>;
type AssessmentProgress = Pick<SimulationState<AssessmentStepId, AssessmentResult>,
  "status" | "steps" | "currentStepIndex" | "percent" | "activityMessage" | "error">;

type AssessmentStatus = "completed";             // extendable (A8)
interface AssessmentRequest { application: LegacyApplication; resumeFromStepIndex?: number; }
interface AssessmentResult {
  assessmentId: string;
  applicationId: string;
  applicationName: string;
  status: AssessmentStatus;
  startedAt: string;
  completedAt: string;
  durationMs: number;
}

interface ReportMetadata {
  reportId: string;
  assessmentId: string;
  applicationName: string;
  status: AssessmentStatus;
  generatedAt: string;
  durationMs: number;
  engine: "simulated-assessment-engine";   // id. The label ("Motor de evaluación simulado" in es) is the key
                                           // modernization.report.engine.simulated
  isSimulated: true;
}
```

### 6.3 Mock catalog (proposal, D12)

15 applications, at least two per technology for 3 of the stacks and one for the rest, spread over every complexity and criticality level, including one very long name and one very long description (Req 19.10, edge case 8). Final names and text are written in the tasks phase, in all three Locales. Each record has a stable `id`, and its name and description are dictionary entries, so the long-name and long-description records exist in every Locale for the 320 px tests (Req 24.20).

### 6.4 New application

```ts
type TemplateId =
  | "crm" | "inventory" | "employees" | "expenses"
  | "sales-dashboard" | "documents" | "projects" | "customer-service";
type SourceMode = "template" | "custom";
type DataModel = "relational" | "document";

interface ArchitectureTraits { dataModel: DataModel; requiresAuth: boolean; usesAi: boolean; }

interface ApplicationTemplate {
  id: TemplateId;
  nameKey: MessageKey;           // newapp.templates.<id>.name, translated
  descriptionKey: MessageKey;
  iconKey: string;               // key into the Lucide icon map
  traits: ArchitectureTraits;    // documented mapping, section 11.2
  usageProfile: UsageProfile;    // section 6.6
}

type BusinessDomainId =
  | "finance" | "insurance" | "health" | "retail" | "logistics" | "manufacturing"
  | "education" | "human-resources" | "professional-services" | "public-sector" | "telecom" | "other";

interface CustomRequirementsDraft {          // raw, as typed
  name: string;
  description: string;
  domain: BusinessDomainId | "";
  domainOther: string;
  objectives: string[];
  features: string[];
  userTypes: string[];
}
interface CustomRequirements {               // trimmed, validated
  name: string;
  description: string;
  domain: BusinessDomainId;
  domainOther?: string;                      // only when domain === "other"
  objectives: string[];
  features: string[];
  userTypes: string[];
}

type ApplicationSource =
  | { kind: "template"; templateId: TemplateId }
  | { kind: "custom"; requirements: CustomRequirements };

type GenerationStepId =
  | "analyze-requirements" | "define-architecture" | "design-data" | "generate-synthetic-data"
  | "create-screens" | "implement-logic" | "refine-ux" | "validate-functionality"
  | "generate-application" | "prepare-cloud-architecture";

type GenerationStep = StepProgress<GenerationStepId>;
type GenerationProgress = Pick<SimulationState<GenerationStepId, GenerationResult>,
  "status" | "steps" | "currentStepIndex" | "percent" | "activityMessage" | "error">;

interface GenerationRequest { source: ApplicationSource; resumeFromStepIndex?: number; }
interface GenerationResult {
  generationId: string;
  sourceKey: string;
  applicationName: string;
  completedAt: string;
  durationMs: number;
}

interface GeneratedApplication {
  id: string;
  sourceKey: string;
  sourceKind: SourceMode;
  locale: Locale;                // Generation_Locale the document was generated in (Req 27.1)
  name: string;                  // artifact title: user text for custom sources, Generation_Locale text for templates
  description: string;           // same rule as name
  views: { id: string; title: string }[];   // at least 3, titles in the Generation_Locale (artifact content)
  html: string;                  // self-contained document, kept in state, never regenerated (Req 27.8)
  filename: string;             // slug + ".html"
  sizeBytes: number;
  generatorVersion: string;
}
```

### 6.5 Architecture

```ts
type ArchitectureServiceId =
  | "cloudfront" | "s3" | "amplify" | "api-gateway" | "lambda"
  | "dynamodb" | "rds" | "cognito" | "bedrock";
type ArchitectureNodeId = ArchitectureServiceId | "users";     // "users" is a diagram-only actor
type ArchitectureLayerId = "delivery-hosting" | "identity" | "api-compute" | "data" | "ai";
type ConnectionKind = "content" | "request" | "auth" | "data" | "ai";   // drives line style + legend

interface AwsServiceDescriptor {                // static catalog, mocks/data/awsServiceCatalog.ts
  id: ArchitectureServiceId;
  name: string;                                 // "Amazon CloudFront": AWS name, never translated
  categoryKey: MessageKey;
  descriptionKey: MessageKey;                   // generic description, translated
  iconKey: string;
}

interface ArchitectureService extends AwsServiceDescriptor {
  layer: ArchitectureLayerId;
  responsibility: MessageDescriptor;            // specific to the generated application (Req 11.11),
                                                // params { applicationName } is raw user text for custom sources
}

interface ArchitectureConnection {
  id: string;
  order: number;                                // 1..n, shown as numbered badge
  from: ArchitectureNodeId;
  to: ArchitectureNodeId;
  labelKey: MessageKey;                         // translated, e.g. es "Invoca funciones"
  kind: ConnectionKind;
  bidirectional: boolean;
}

interface ArchitectureDefinition {
  id: string;
  sourceKey: string;
  applicationName: string;
  traits: ArchitectureTraits;
  layers: { id: ArchitectureLayerId; titleKey: MessageKey; order: number }[];
  services: ArchitectureService[];
  connections: ArchitectureConnection[];
  rationale: MessageDescriptor[];               // why conditional services were included
  summary: MessageDescriptor;                   // params { applicationName, serviceCount, connectionCount }.
                                                // The full text alternative (Req 11.14) is composed by the presentation
                                                // layer from summary, services and ordered connections in the Active_Locale
  usageProfile: UsageProfile;
  isSimulatedProposal: true;                    // Req 11.16
  generatorVersion: string;
}
```

### 6.6 Cost

```ts
type AwsRegionId = "sa-east-1" | "us-east-1";

interface RegionDescriptor {
  id: AwsRegionId;
  awsName: string;           // "São Paulo" or "US East N. Virginia": AWS names, never translated. The code is `id`.
  isRegionalAlternativeForChile: boolean;   // true for sa-east-1. The suffix text is a dictionary entry (section 12.3)
  isChileRegion: false;      // literal type: no region may be modeled as Chile (Req 12.8)
}

interface UsageProfile {
  tier: "small" | "medium" | "large";
  monthlyActiveUsers: number;
  monthlyApiRequests: number;
  storageGb: number;
  dataTransferOutGb: number;
  databaseStorageGb: number;
  monthlyAiRequests: number;     // 0 when Bedrock is not used
}

interface CostRow {
  serviceId: ArchitectureServiceId;
  serviceName: string;
  basis: MessageDescriptor;                            // e.g. key cost.basis.requestsPerMonth, params { quantity: 1200000 }
  amountCents: Record<AwsRegionId, number>;            // integers, >= 0
  differenceCents: number;                             // sa-east-1 minus us-east-1
}

interface RegionCostEstimate {
  region: RegionDescriptor;
  lines: { serviceId: ArchitectureServiceId; amountCents: number }[];
  totalCents: number;                                  // sum of lines, exactly
}

interface CostCalculationMetadata {
  pricingModelVersion: string;
  calculatedAt: string;
  currency: "USD";
  isIllustrative: true;
  roundingRule: "per-line-half-up-to-cent";
  assumptions: MessageDescriptor[];                    // shown to the user, resolved in the Active_Locale
}

interface CostComparison {
  id: string;
  architectureId: string;
  currency: "USD";
  usageProfile: UsageProfile;
  rows: CostRow[];
  regions: [RegionCostEstimate, RegionCostEstimate];   // [sa-east-1, us-east-1]
  totalDifferenceCents: number;                        // absolute difference of totals
  totalDifferencePercent: number;                      // relative to the cheaper total; 0 if both 0
  cheaperRegion: AwsRegionId | null;                   // null when totals are equal (Req 12.5)
  metadata: CostCalculationMetadata;
}
```

### 6.7 Workflow, services container, config

`ModernizationState`, `NewAppState` and `SimulationState` are defined in section 4.2. `WorkflowState` (Req 22.1) is the union `{ modernization: ModernizationState; newApp: NewAppState }`. `ServiceError`, `Locale`, `ThemePreference`, `ResolvedTheme`, `UserPreferences`, `MessageDescriptor` and `ValidationIssue` are in 6.1 (Req 22.5). `MessageKey` is derived from the canonical dictionary (section 19.3).

Rule for every record in this section: static presentation text is a `MessageKey` field named `*Key`, text that needs parameters is a `MessageDescriptor`, and technical names (AWS service and region names, technology and version names, ids, codes) stay plain strings. No field holds resolved text in any Locale, except the artifact content of `GeneratedApplication`, which is generated for an explicit Generation_Locale (Req 15.12).

---

## 7. Service layer

### 7.1 Principles

- Every method returns a `Promise`. Every method accepts `{ signal?: AbortSignal }`.
- Errors reject with a `ServiceError` shaped object. Abort rejects with code `ABORTED` and the UI ignores it.
- Components and hooks obtain services only through `useServices()` (React context). `main.tsx` is the only place that calls `createMockServices`. Tests inject their own container (`createTestServices`).
- Pure logic reused by mocks lives in `domain/` so a real implementation can replace the service without losing rules the UI also needs (validation, filtering).

### 7.2 Contracts

```ts
interface RequestOptions { signal?: AbortSignal; }
interface JobCallbacks<TStepId extends string> { onEvent: (event: StepEvent<TStepId>) => void; }

// --- modernizationService -------------------------------------------------
interface LegacyCatalogApi {
  listLegacyApplications(options?: RequestOptions): Promise<LegacyApplication[]>;
}
interface AssessmentApi {
  runAssessment(
    request: AssessmentRequest & { runId: number },
    callbacks: JobCallbacks<AssessmentStepId>,
    options?: RequestOptions,
  ): Promise<AssessmentResult>;                   // rejects with ServiceError (stepId set) on failure
}
interface ModernizationService extends LegacyCatalogApi, AssessmentApi {}

// --- applicationGenerationService -----------------------------------------
interface TemplateCatalogApi {
  listTemplates(options?: RequestOptions): Promise<ApplicationTemplate[]>;
}
interface GenerationJobApi {
  runGeneration(
    request: GenerationRequest & { runId: number },
    callbacks: JobCallbacks<GenerationStepId>,
    options?: RequestOptions,
  ): Promise<GenerationResult>;
}
interface HtmlGenerationRequest { source: ApplicationSource; locale: Locale; }   // locale = Generation_Locale
interface HtmlGenerationApi {
  // The only service method that receives a Locale (Req 15.12, 27.1). Same request, same output (Req 27.10).
  generateApplication(request: HtmlGenerationRequest, options?: RequestOptions): Promise<GeneratedApplication>;
}
interface ArchitectureGenerationApi {
  generateArchitecture(source: ApplicationSource, options?: RequestOptions): Promise<ArchitectureDefinition>;
}
interface ApplicationGenerationService
  extends TemplateCatalogApi, GenerationJobApi, HtmlGenerationApi, ArchitectureGenerationApi {}

// --- reportService --------------------------------------------------------
interface ReportService {
  getReportMetadata(result: AssessmentResult, options?: RequestOptions): Promise<ReportMetadata>;
}

// --- costEstimationService ------------------------------------------------
interface CostEstimationService {
  estimateRegionalCosts(
    architecture: ArchitectureDefinition,
    options?: RequestOptions,
  ): Promise<CostComparison>;
}

// --- container and configuration -----------------------------------------
interface Services {
  modernization: ModernizationService;
  applicationGeneration: ApplicationGenerationService;
  report: ReportService;
  costEstimation: CostEstimationService;
}

interface FailureRule {
  target: "catalog" | "templates" | "assessment" | "generation" | "html" | "architecture" | "report" | "cost";
  stepId?: AssessmentStepId | GenerationStepId;     // for job targets
  mode: "once" | "always";
}
interface MockServiceConfig {
  latencyMs: number | { min: number; max: number };  // default { 400, 900 }
  assessmentDurationMs: number;                      // default 30_000
  generationDurationMs: number;                      // default 38_000
  speedFactor: number;                               // default 1; ?velocidad=2 halves durations
  failures: FailureRule[];                           // default []
  seed: number;                                      // default 1, seeds jitter and ids
  now: () => Date;                                   // injectable clock
}
declare function createMockServices(config?: Partial<MockServiceConfig>): Services;
```

### 7.3 Behavioral guarantees (tested, Req 15, 20.1)

| Guarantee | Detail |
|-----------|--------|
| Async | All methods return Promises, never synchronous values. |
| Latency | Wait is `latencyMs` (seeded jitter), driven by `setTimeout`. `0` allowed in tests. |
| Cancellation | Abort before or during a call rejects with `ABORTED` and clears timers. |
| Typed errors | Failures reject with `ServiceError` (`code`, optional raw `params`, `retryable`, optional `stepId`). No message text (Req 25.5). |
| Locale neutrality | Every method except `generateApplication` takes no Locale, and returns deep-equal results for the same input whatever the Active_Locale (Req 25.11). Verified by running each method under each Locale in the test providers. |
| Replaceable messages | A stub service that returns the same codes, keys and params as the mocks renders in all Locales with no component change (Req 25.13). |
| Determinism | Same input and config give deep-equal output for `generateApplication`, `generateArchitecture`, `estimateRegionalCosts` (Req 10.15, 11.7, 12.13). IDs derive from `sourceKey` and the seed. |
| Conformance | Returned objects satisfy the contract types (checked by type-level tests and runtime shape assertions). |
| Replaceability | Swapping the registry for another `Services` implementation requires no UI change (a test renders screens with a stub `Services`). |

### 7.4 Domain functions used by mocks and UI

| Function | Used by | Purpose |
|----------|---------|---------|
| `filterLegacyApplications(apps, filters, getSearchText)` | `useLegacyCatalog` | Trim and lowercase, `includes` (no RegExp, edge case 2), whitespace-only = empty, AND across search and filters. `getSearchText(app)` is injected by the hook (section 19.9, A22), so the function stays pure and Locale-free. Filters hold ids. |
| `validateCustomRequirements(draft)` | form hook, selectors | Rules in section 8.3, returns `{ valid, issues: ValidationIssue[] }` with codes and raw params, no text (Req 25.10). |
| `toCustomRequirements(draft)` | `CONFIRM_SOURCE` | Trims and removes empty items. |
| `sourceKey(source)` | state, services | Stable key: `template:<id>` or `custom:<hash of normalized fields>`. |
| `deriveTraits(source, templates)` | architecture service | Section 11.1. |
| `calculateCostComparison(...)` | cost service | Section 12.1. |
| `buildDocument(localizedBlueprint, options)` | HTML service | Section 10 and 22. The blueprint is already localized for the Generation_Locale. |
| `escapeHtml`, `serializeJsonForScript` | HTML builder | Section 10.3. |

---

## 8. Feature designs

### 8.1 Scenario selector

`ScenarioSelectorPage` renders two `ScenarioCard` components built on shadcn `Card`. Each card is a single `<button>` or a `Link` styled as a card (activated by pointer, touch, Enter, Space for buttons). Titles, descriptions and Lucide icons (`Workflow` / `Sparkles` are examples) are keys in the `scenarios` dictionary of each Locale (A24: the two product names are identical in all three). The page also consumes `location.state.reset` (D15).

### 8.2 Modernization-0, catalog (Req 4)

- Localization (Req 24.10, 24.18, 24.21, 24.22): the hook resolves `nameKey`, `descriptionKey` and the technology name for display and search with the active translator. Filters and the selected application are stored as ids, so they stay valid when the Locale changes. The list is ordered with the Locale collator (section 21.3). The result count uses a plural message (`{count}` of `{total}`), selected with `Intl.PluralRules`. The hidden-selection notice and every label are keys.
- `useLegacyCatalog()` loads through `useServices().modernization.listLegacyApplications` using `useAsyncResource` (loading, error, retry, abort on unmount). Returns `{ status, apps, visibleApps, filters, setFilters, clear, selectedHidden }`.
- `CatalogToolbar`: search `Input` (label "Buscar aplicaciones"), clear-filters button, result count in an `aria-live="polite"` node ("12 de 15 aplicaciones").
- `CatalogFilters`: three shadcn `Select`s. Below 768 px they live in a `Sheet` opened by a "Filtros" button (with active filter count badge). From 768 px they are inline.
- Listing: below 1024 px `LegacyAppCard` list (1 column on mobile, 2 on tablet). From 1024 px `LegacyAppTable` (semantic `<table>`, sortable not required). Selection is a radio-group pattern (`role="radiogroup"` with radio inputs) in both variants so keyboard use is native.
- Selected app hidden by filters: `SelectedAppSummary` (sticky bottom bar on mobile, side panel on desktop) shows "La aplicación seleccionada está oculta por los filtros actuales" (Req 4.18).
- States: `Skeleton` cards or rows while loading; `StatePanel kind="empty"` with clear-filters; `StatePanel kind="error"` with "Reintentar".
- Primary action "Iniciar evaluación" is disabled until a selection exists. On click: `SELECT_APPLICATION` already stored, navigate to Modernization-1.

### 8.3 New App-0, source and custom form (Req 7, 8)

- `SourceSwitch`: shadcn `Tabs` ("Plantillas" / "Aplicación personalizada"), resolving A11 as one screen with a switch. Tab change dispatches `SET_MODE`. The inactive panel is unmounted. Form values live in `customDraft` so they are retained (Req 7.4, 8.16).
- `TemplateGrid`: radio-group of `TemplateCard`s (name, description, icon). Loading skeletons, error and retry via `useTemplates`.
- `CustomRequirementsForm` uses `useCustomRequirementsForm`:
  - Controlled inputs dispatch `UPDATE_DRAFT`.
  - Local state: `touched` per field. Validation on blur (Req 8.11) and for all fields on submit (Req 8.12), then focus moves to the first invalid control using refs in field order.
  - Each error is rendered in an element with an id, wired through `aria-describedby`, and the control has `aria-invalid` (Req 8.17).
  - `CharCounter` for fields with a max (Req 8.15).
  - `ListField` supports add and remove; rows have accessible labels ("Objetivo 2"); add button disabled at the maximum; at least one row always remains.
  - User text is rendered through React text nodes only, never `dangerouslySetInnerHTML` (Req 8.20).
- Business domain options (proposal D12): Finanzas, Seguros, Salud, Retail y comercio, Logística, Manufactura, Educación, Recursos humanos, Servicios profesionales, Sector público, Telecomunicaciones, Otro. These are the `es` labels of the `BusinessDomainId` values. The `en` and `pt-BR` labels are dictionary entries, and the generated application has its own labels in the Generation_Locale (section 22.2).
- User-entered values (name, description, list items, "other" domain) are never translated or transformed when the Locale changes. Drafts, touched flags and open errors are kept across a Locale switch (Req 8.23, 24.17).
- Validation rules (single source: `customRequirementsRules.ts`, shared by validator, counters and tests):

| Field | Rule (after trimming) |
|-------|----------------------|
| name | 3–60 characters |
| description | 20–500 characters |
| domain | required selection |
| domainOther | required only if domain is "other": 3–50 characters |
| objectives | 1–5 items, each 5–120 chars, no empty, no case-insensitive duplicates |
| features | 1–10 items, each 3–80 chars, no empty, no duplicates |
| userTypes | 1–6 items, each 3–40 chars, no empty, no duplicates |

  Whitespace-only is empty. Duplicate comparison uses `trim().normalize("NFC").toLowerCase()`, which does not depend on the Active_Locale (decision D24, Req 25.11). The rules emit `ValidationIssue` codes with raw params such as `{ min, max, actual }`, and the form resolves `errors.validation.<code>` at render, so open error messages follow a Locale change (Req 25.10). Length limits count the characters as typed and are identical in every Locale.
- "Generar aplicación" is enabled by `selectCanStartGeneration`. On click: `CONFIRM_SOURCE` (trimmed `CustomRequirements` or the template id), then navigate. A single-use guard prevents double activation.

### 8.4 Simulation screens (Modernization-1 and New App-1)

Shared components in `components/simulation/`:

- `ProgressSummary`: percentage (`Progress` from shadcn with `role=progressbar`, `aria-valuenow`), current step name, step count ("Paso 3 de 8"), and `ActivityMessage` (text with `aria-live` off, announcements are made by `useAnnounce` to avoid duplicate speech).
- `ProgressTimeline`: `<ol>` of steps. Each item shows icon (Lucide `Circle`, `Loader2`, `CheckCircle2`, `XCircle`) plus text status ("Pendiente", "En curso", "Completado", "Error"), so status never relies on color alone. The in-progress item has `aria-current="step"`.
- `SimulationErrorPanel`: error message, "Reintentar" (retry from failed step) and "Volver" buttons.
- Completion panel: success `StatePanel` with "Continuar".

Responsive behavior:

| Viewport | Layout |
|----------|--------|
| Mobile (<768) | Single column. `ProgressSummary` is sticky at the top under the header with the current step title. The timeline is a vertical list. The current step is scrolled into view (`scrollIntoView({ block: "nearest" })`, `behavior: "auto"` when reduced motion) after each step change (Req 14.6). Completed steps collapse to a single line. |
| Tablet (768–1023) | Single column, wider cards, timeline items show description lines. |
| Desktop (≥1024) | Two columns: timeline left (7/12), summary and activity panel right (5/12, sticky). |

Reduced motion (Req 5.16, 9.16): `useReducedMotion` reads `prefers-reduced-motion`. The progress bar drops its CSS transition, the spinner is replaced by a static icon, and Tailwind `motion-reduce:` variants disable animations. Values still update.

Live region announcements (Req 17.5): `useAnnounce` writes into a shared visually-hidden `role="status"` region (and `role="alert"` for errors). Messages are sent on step change, completion, and failure. Percent updates are not announced per tick. Step names come from `workflow.<assessment|generation>.steps.<stepId>.name` and `.description`, status text from `workflow.status.<status>`, and the activity text from the stored descriptor, all resolved at render. A Locale switch during a run therefore re-renders the same state in the new Locale within one render and changes nothing else (section 20.3).

### 8.5 Modernization-2, report placeholder (Req 6)

- `ReportPage` loads `reportService.getReportMetadata(assessment.result)` once (cached in `modernization.report`) with skeleton, error and retry states.
- `ReportSummary`: application name, description, technology, version, age, complexity, criticality (reuses `LabeledValue`). Status badge "Completado" (icon + text).
- `ReportMetadataList`: `<dl>` with report id, `generatedAt` formatted by `formatters.dateTime` (`i18n/formatters.ts`, section 21; `Intl.DateTimeFormat` with the Intl tag of the Active_Locale and explicit component options `day`, `month: "long"`, `year`, `hour`, `minute`, `second` with `hourCycle: "h23"`, plus `timeZoneName: "short"`; `dateStyle`/`timeStyle` are not used because they cannot be combined with `timeZoneName`; user local time by default with an optional IANA `timeZone` argument; the textual month avoids ambiguous numeric dates in every Locale, e.g. in `es` `27 de noviembre de 2026 a las 14:05:09 CLST`; invalid dates throw `RangeError`, Req 6.10), duration formatted by `formatters.duration` (`i18n/formatters.ts`; unit text localized through the `Intl.NumberFormat` unit style; convention: `850 ms` below one second, then seconds rounded to the nearest second as `30 s`, `1 min`, `1 min 5 s`; negative or non-finite input throws `RangeError`), application name, engine label "Motor de evaluación simulado".
- `ReportPlaceholder`: the **only** component that knows the report body. Props contract:

```ts
interface ReportContentProps {
  application: LegacyApplication;
  metadata: ReportMetadata;
}
// ReportPlaceholder: React.FC<ReportContentProps>. Replaced by a real component with the same props.
```

  It is visibly labeled "Contenido de ejemplo (marcador de posición)" with a dashed border and a note that the report is not real (Req 6.4, 6.5, 6.7). `ReportPage` receives the component through a single import in `components/modernization/reportContent.ts`, so swapping it touches one file (Req 6.6).
- Controls: "Volver al inicio" and "Reiniciar" (both reset and go to `/`).

### 8.6 New App-2, result (Req 10, 11, 12)

`ResultPage` on mount requests, in this order and in parallel where independent: `generateApplication({ source, locale: generationLocale })` and `generateArchitecture(source)`. `generationLocale` comes from workflow state, never from the Active_Locale. When the architecture resolves it requests `estimateRegionalCosts(architecture)`. Results are stored in `artifacts.*` and not re-requested when already `success` for the same `sourceKey` (back/forward safe). Each section has its own skeleton, error panel and retry.

Layout: two `section`s with headings "Aplicación generada" and "Arquitectura AWS propuesta". The cost comparison is a sub-section of the architecture section.

- `GeneratedAppPanel`: name, source ("Plantilla: CRM" or "Aplicación personalizada"), description, view list, buttons "Abrir aplicación" and "Descargar HTML", collapsible "Vista previa" (`AppPreview`, sandboxed iframe, lazy mounted). Pop-up blocked: `Alert` with explanation and the download button highlighted (Req 10.13).
- Generation language row: "Idioma de la aplicación generada: `<native name of generationLocale>`" (Req 27.9). The sentence is resolved in the Active_Locale and the native name comes from the locale registry (section 19.1). Text taken from the artifact (name, description, view titles) is rendered with `lang={app.locale}`.
- Changing the Active_Locale or the theme on this screen never re-requests or replaces the application. The request effect depends on `sourceKey` and `generationLocale` only, and the application section keeps its state. Architecture and cost are Locale-neutral descriptors and re-render in the new Locale without a request (Req 27.8, section 22.1).
- Architecture and cost: sections 11 and 12.
- Footer actions: "Reiniciar" (Req 3.5).

---

## 9. Generated HTML delivery (Req 10.10 to 10.14)

### 9.1 Flow

```mermaid
sequenceDiagram
  participant U as User
  participant P as ResultPage
  participant S as applicationGenerationService
  participant H as useGeneratedAppLauncher
  participant R as BlobUrlRegistry
  P->>S: generateApplication({ source, locale: generationLocale })
  S-->>P: GeneratedApplication (html string)
  P->>P: store in newApp.artifacts.application
  U->>H: click "Abrir aplicación"
  H->>R: getOrCreateUrl(app.id, html)  (Blob type text/html;charset=utf-8)
  H->>H: window.open(url, "_blank") synchronously
  alt window returned
    H->>H: win.opener = null
    H->>R: revokeAfter(url, 30s)
  else null (blocked)
    H->>R: revoke(url)
    H-->>U: blocked alert + download button
  end
  Note over R: unmount, html change, or restart -> revokeAfter(url, delay), never leaks
```

### 9.2 `BlobUrlRegistry` (`utils/blobUrlRegistry.ts`)

A small module-level class with an injectable `URL`-like API (for tests). Responsibilities: create a Blob `new Blob([html], { type: "text/html;charset=utf-8" })` and its URL, cache one URL per `GeneratedApplication.id` while valid, `revokeAfter(url, ms)` (timer based, default 30 000 ms, configurable), `revokeNow(url)`, and `revokeAll()` (called on page `pagehide`). Revocation after unmount runs on a registry-owned timer, so closing the section does not cancel the delay that lets the new tab load (Req 10.12).

### 9.3 `useGeneratedAppLauncher(app)`

State `{ status: "idle" | "opened" | "blocked" | "error" }`. `open()`:
1. Returns immediately if an open is in flight (`openLockRef`, released after 600 ms). The button also gets `aria-disabled` while locked (edge case 5, Req 17.6).
2. Gets or creates the URL (one Blob per app).
3. Calls `window.open(url, "_blank")` in the same synchronous call stack as the click (iOS Safari, risk R1).
4. `null` → `blocked`, revoke now. Otherwise `win.opener = null`, schedule revoke, `opened`.
5. Any exception → `error` with retry.

`download()` creates an `<a download=filename>` from a temporary URL, clicks it, and revokes it after the click. Cleanup on unmount calls `revokeAfter` for the app URL.

### 9.4 Security notes

- The Blob document shares the Studio origin. Mitigations: all user text escaped (section 10.3), no inline event handler built from user data, CSP `<meta>` in the generated document, and `opener = null`.
- The in-page preview uses `sandbox="allow-scripts"` without `allow-same-origin`, so it runs in an opaque origin and cannot reach Studio state or storage.

---

## 10. Mock HTML generator

### 10.1 Pipeline

```
(ApplicationSource, Generation_Locale) ──► Blueprint ──► localize(blueprint, generatedAppCatalog[locale]) ──► buildDocument ──► html string
(template or custom + explicit locale)   (ids, raw data,   (resolves keys, formats raw values,            (pure, deterministic)
                                          message keys)     inserts user text as plain text)
```

- **Blueprint** is plain data: `title`, `description`, `domainLabel`, `accent`, `navigation`, `views: ViewSpec[]` (≥ 3), `dataset` (synthetic rows keyed by collection), `userTypes`, `features`. For template blueprints every text field is a key into the generated-app catalog, `dataset` cells hold raw numbers, ISO dates or text keys, and `domainLabel` is a domain id. For the custom blueprint, `title`, `description`, `userTypes` and `features` are the user's raw text. Section 22 defines the localization step. The Spanish names quoted below (Panel, Registros, Nuevo registro, Usuarios y roles) are the `es` catalog values of the generic custom-blueprint keys.
- Template blueprints are static modules in `mocks/data/blueprints/<template>.ts` (8 files). The custom blueprint is built by `buildCustomBlueprint(requirements)` from a generic structure: Panel (KPIs from features), Registros (searchable and sortable table whose columns come from the first features), Nuevo registro (form that appends to the dataset), Usuarios y roles (from `userTypes`).
- `ViewSpec.kind` is a closed set: `"dashboard" | "table" | "form" | "cards"`. The embedded runtime script renders these four kinds, so one script serves all applications (risk R3). Each application includes navigation between views and at least one of search, filter, sort or form submission on the embedded data (Req 10.8).

### 10.2 Document structure (Req 10.4 to 10.6, 10.16, 10.18)

`<!doctype html><html lang="{Generation_Locale}">`, `<meta charset>`, `<meta name="viewport" content="width=device-width, initial-scale=1">`, CSP meta (`default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data:`), `<title>` with the escaped application name, one `<style>` (mobile-first, breakpoints at 768 and 1024), body with header, nav, `<main>`, and a visible banner in the Generation_Locale (key `generatedApp.banner`, `es` value "Aplicación simulada generada para demostración con datos sintéticos"). The head also declares `<meta name="color-scheme" content="light">`, the stylesheet sets `:root { color-scheme: light }`, and no rule reads `prefers-color-scheme` (section 22.4). Data is embedded as `<script type="application/json" id="app-data">`, followed by one `<script>` with the static runtime. No external URLs, fonts, images or `fetch`. A test scans for `http:`, `https:`, `//`, `url(` and `import` outside text content.

### 10.3 Escaping

- `escapeHtml(text)` escapes `& < > " '` and backtick for text nodes and attributes.
- `serializeJsonForScript(value)` uses `JSON.stringify`, then replaces `<`, `>`, `&`, `U+2028`, `U+2029` with `\uXXXX` so no value can close the script element.
- The runtime script writes dataset values with `textContent` and `createElement`, never `innerHTML`. Catalog strings pass through the same escaping as user text, and user text is inserted into translated sentences as plain text before escaping, in every Locale (Req 25.14, 27.5, 27.12).
- User text appears in the document in three places only: title, JSON dataset, and server-side-built headings, all passed through the functions above.

### 10.4 Determinism

No `Date.now`, `Math.random` or environment reads inside generation. Synthetic data is fixed per blueprint. Custom-source variation derives from a seeded generator initialized with a hash of `sourceKey`. Same input and same Generation_Locale give byte-identical output, and the same input in different Locales gives different localized content (Req 10.15, 27.10). Every `Intl` call receives an explicit Intl tag and, for dates, the `UTC` time zone, so the host language and time zone never leak into the output.

### 10.5 Performance

`mockApplicationGenerationService` loads `domain/html/*` and blueprints with `import()`, so they are a separate chunk, fetched only on New App-2 (or in tests). Expected document size is below 100 KB.

---

## 11. AWS architecture

### 11.1 Generation (`domain/architecture`)

Inputs: `ApplicationSource`. Steps:
1. `deriveTraits`: template traits from its definition (table in 11.2). For custom requirements:
   - `dataModel`: from the domain mapping (11.2).
   - `requiresAuth`: `userTypes.length >= 2` or any feature or objective that contains an authentication keyword.
   - `usesAi`: any feature or objective that contains an AI keyword.
   - Keywords are data in `domain/architecture/keywords.ts`: one list per trait with the `es`, `en` and `pt-BR` terms together (for example the authentication list holds login, sign in, inicio de sesión, autenticación, authentication, autenticação, role, rol, papel, permission, permiso, permissão, and the AI list holds AI, IA, inteligencia artificial, artificial intelligence, inteligência artificial, predictive, predictivo, preditivo, recommendation, recomendación, recomendação, assistant, asistente, assistente, chatbot, summary, resumen, resumo, classification, clasificación, classificação, generative, generativo). The list is illustrative and is finalized in the tasks phase.
   - Matching is on whole words, after Unicode normalization (NFD, diacritics removed) and lowercasing with the locale-invariant `toLowerCase()`. All lists are always active, whatever the Active_Locale, because the user may type in any language and the result must not depend on the UI language (Req 25.11, decision D24). Property tests cover accented and unaccented forms.
2. `selectServices`: always CloudFront, Amplify, S3, API Gateway, Lambda, and one of RDS or DynamoDB. Add Cognito if `requiresAuth`, Bedrock if `usesAi`.
3. `buildConnections` from a rule table (below) with explicit `order`.
4. Contextual responsibility sentences are descriptors: key `architecture.responsibility.<templateOrGeneric>.<serviceId>` with `params: { applicationName }`, defined in `mocks/data/awsServiceCatalog.ts`. The architecture, its `summary` and its `rationale` are identical in every Locale (Req 25.11). Text appears only when the presentation layer resolves them.
5. `usageProfile`: template-defined, or derived from `userTypes`, `features` count for custom (tier by size).

Connection rules (labels are message keys `architecture.connection.<ruleId>.label`, and the table shows their `es` values):

| # | From → To | Kind | Label (es) | Condition |
|---|-----------|------|------------|-----------|
| 1 | users → cloudfront | content | Solicitudes HTTPS | always |
| 2 | cloudfront → amplify | content | Entrega la interfaz web | always |
| 3 | cloudfront → s3 | content | Entrega archivos estáticos | always |
| 4 | cloudfront → api-gateway | request | Reenvía llamadas /api | always |
| 5 | api-gateway → cognito | auth | Valida identidad y roles | Cognito |
| 6 | api-gateway → lambda | request | Invoca la lógica de negocio | always |
| 7 | lambda → rds / dynamodb | data | Lee y escribe datos | always (one of) |
| 8 | lambda → s3 | data | Guarda y lee archivos | `documents` template and custom with file-related features |
| 9 | lambda → bedrock | ai | Solicita inferencia de IA | Bedrock |

### 11.2 Documented mapping (decision D12)

| Template | Data store | Cognito | Bedrock | Rationale |
|----------|-----------|---------|---------|-----------|
| CRM | RDS | yes | yes | Relational customers and deals, AI lead scoring |
| Inventory | RDS | yes | no | Transactional stock movements |
| Employees | RDS | yes | no | Relational HR records, roles |
| Expenses | RDS | yes | yes | Relational approvals, AI receipt classification |
| Sales dashboard | DynamoDB | yes | yes | Pre-aggregated key-value metrics, AI insights |
| Documents | DynamoDB | yes | yes | Document metadata, AI summaries (files in S3) |
| Projects | RDS | yes | no | Relational tasks and assignments |
| Customer service | DynamoDB | yes | yes | Conversation documents, AI assistant |

Custom domain to data store: `retail`, `telecom`, `education` → DynamoDB; all others, including `other`, → RDS. Because every template requires sign-in, the "Cognito is conditional" and "Bedrock is conditional" rules are verified with templates (Bedrock off for 3 templates) and custom inputs (Cognito off for a single user type without auth keywords).

### 11.3 Diagram rendering (decision D6)

- `layoutDiagram(architecture, mode)` is a pure function returning node positions and edge paths from the layer order: columns by layer (`delivery-hosting`, `identity`, `api-compute`, `data`, `ai`), nodes stacked within a layer, orthogonal edges with arrowheads. Deterministic and unit tested (no overlapping nodes, every connection has a path).
- **≥768 px**: `<svg viewBox>` scaled to container width with `preserveAspectRatio`, each node is a rounded rectangle with Lucide icon (rendered as SVG group), service name, and layer label. Edges are `<path marker-end>` with a numbered badge. Line styles differ by kind (solid, dashed, dotted, double) and `DiagramLegend` explains them, so meaning does not rely on color (Req 11.10). The SVG has `role="img"` plus `aria-labelledby` pointing at the title and a visually hidden text alternative that the presentation layer composes from `summary`, the service list and the ordered connection list in the Active_Locale (Req 11.14). To keep the layout Locale-independent, the SVG contains only AWS service names (never translated), icons and numeric badges. Layer titles and connection labels are HTML text laid out by CSS over the same columns and shown in `ConnectionList`, so they wrap with the longest translation without clipping (Req 24.20). `layoutDiagram` takes no text input, so a Locale change never recomputes it. All strokes and fills use theme tokens (section 23.5).
- **<768 px**: vertical flow of layer groups, with `ArrowDown` connectors showing numbered labels. No clipping, no horizontal scroll (Req 11.13).
- Below the diagram, `ServiceList` (name, layer, responsibility) and `ConnectionList` (`<ol>` "1. Usuarios → Amazon CloudFront: Solicitudes HTTPS") give the text form (Req 11.11, 11.12).
- A banner states: "Propuesta generada por una simulación. No es un diseño validado." (Req 11.16).
- No network requests: icons are bundled Lucide components (Req 11.15).

---

## 12. Regional cost comparison

### 12.1 Calculation (`domain/cost/calculateCostComparison.ts`)

- `mocks/data/pricing.ts` holds, per service, `fixedMonthlyCents` and a list of usage drivers `{ driver: keyof UsageProfile, unit, centsPerUnit: Record<AwsRegionId, number> }`. Prices are illustrative, with São Paulo typically 20 to 60 % above N. Virginia (decision D8).
- Per service and region: `lineCents = roundHalfUp(fixed + Σ(quantity × centsPerUnit))`, **rounded once per line**, integers, clamped at `>= 0`.
- Region total = sum of the rounded line values of that region, so the displayed total always equals the displayed rows (Req 12.14, edge case 14).
- `differenceCents(row) = sa - us`. `totalDifferenceCents = |saTotal - usTotal|`. `totalDifferencePercent = diff / min(saTotal, usTotal) * 100`, or `0` when the minimum is `0`.
- `cheaperRegion` is `null` when totals are equal.
- Only the services present in the architecture are priced. Bedrock quantity uses `monthlyAiRequests`.
- Money formatting is presentation work, done by `formatters.money(cents)` and `formatters.moneyWithCode(cents)` (`i18n/formatters.ts`, section 21.3): two decimals, the separators of the Active_Locale, thousands grouping per the `FOUR_DIGIT_GROUPING` policy (provisionally always applied, pending A18), input must be a non-negative safe integer or `RangeError`. The currency code `USD` is shown in each value or column header (Req 12.11, 12.12, 26.4). `domain/cost/money.ts` keeps only integer-cent arithmetic. Percent uses `formatters.percent` with exactly one decimal in every Locale. Displayed totals and differences are formatted from the same integer cents as the rows, so they equal the sum and difference of the displayed rows in every Locale (Req 26.7, edge case 14).

### 12.2 Components

- `CostComparisonSection` loads cost via the hook, shows skeleton, error with retry, then:
  - `RegionNotice` (always visible): both disclaimers.
  - `UsageProfileSummary`: the assumed profile as a `<dl>` (users, requests, storage, transfer, DB storage, AI requests), labeled "Perfil de uso supuesto" (Req 12.15).
  - `CostSummaryBanner`: totals per region, difference in USD and %, and the badge "Más económica" (icon + text) on the cheaper region, or "Costo estimado igual en ambas regiones" with no highlight (Req 12.4, 12.5, 12.17).
  - Table or cards via `useBreakpoint`:
    - **≥768 px**: `CostTable`, a semantic `<table>` with `<caption>`, columns Servicio, São Paulo (USD), N. Virginia (USD), Diferencia (USD). First column sticky when the container scrolls horizontally. The footer row holds totals.
    - **<768 px**: `CostCardList`, one card per service (service name as title, two rows for regions and a difference row), then a totals card. No horizontal scroll (Req 12.16).

### 12.3 Region and price statements

The region name and code are technical and never translated. Only the regional-alternative suffix and the two notices are dictionary entries (`cost` dictionary, one per Locale). The table shows the `es` values, which tests import from the `es` dictionary:

| Key | Text |
|-----|------|
| `region.saoPaulo` | `São Paulo (sa-east-1) — alternativa regional para Chile` |
| `region.virginia` | `US East N. Virginia (us-east-1)` |
| `notice.noChileRegion` | `AWS no tiene una región en Chile. São Paulo (sa-east-1) se muestra como alternativa regional para Chile.` |
| `notice.illustrative` | `Todos los precios son estimaciones simuladas e ilustrativas en USD y no corresponden a precios oficiales de AWS.` |

### 12.4 Wording check and pending A17

If you prefer different Spanish wording for these four strings, change them here before implementation. They are the only exact-text requirements (Req 12.6 to 12.10).

A17 is pending. The `es` wording above and the `pt-BR` wording of the requirements assumption ("alternativa regional para o Chile") are working values, and the `en` wording is provisional. Region labels are composed as `<awsName> (<id>)` followed by the dictionary suffix `cost.regionalAlternative` for `sa-east-1` only, for example `São Paulo (sa-east-1) — alternativa regional para Chile`. The notices are the keys `cost.notice.noChileRegion` and `cost.notice.illustrative`. Changing the approved wording touches those keys in the three dictionaries and the tests that import them, and no component or service. Tests assert, in every Locale, that both notices are present, that the São Paulo label has the suffix, and that no region has `isChileRegion: true` (Req 12.8). They do not assert provisional `en` and `pt-BR` text beyond non-emptiness until A17 is decided.

---

## 13. UX, design system and responsive behavior

### 13.1 Application layout

```
┌──────────────────────────────────────────────┐
│ SkipLink                                     │
│ Header: logo | nav | [Idioma] [Tema] | menu  │  <header> (landmark banner)
├──────────────────────────────────────────────┤
│ WorkflowLayout (only in workflows)           │
│   StepIndicator "Paso 2 de 3"  + [Inicio]    │  <nav aria-label="Progreso del flujo">
│   RedirectNotice (optional)                  │
│   <main id="contenido-principal">            │  <main>
│     <h1 tabIndex=-1> … page content          │
├──────────────────────────────────────────────┤
│ Footer: "Demostración con datos simulados"   │  <footer>
└──────────────────────────────────────────────┘
```

Content is centered with `max-w-screen-xl` (1280 px) and `px-4 md:px-6 lg:px-8`. At 2560 px content stays centered, no horizontal scrolling at 320 to 2560 px (Req 14.2). Zoom to 200 % keeps single-column reflow (Req 14.12).

### 13.2 Breakpoints (Tailwind defaults match Req glossary)

| Name | Width | Tailwind | Usage |
|------|-------|----------|-------|
| Mobile | < 768 | base | Base styles, sheet nav, cards, stacked diagram |
| Tablet | 768–1023 | `md:` | Two-column grids, inline filters, tables for cost |
| Desktop | ≥ 1024 | `lg:` | Header nav inline, catalog table, two-column simulation |
| Wide | ≥ 1280 | `xl:` | Max container, looser gaps |

`useBreakpoint()` returns `"mobile" | "tablet" | "desktop"` using `matchMedia("(min-width: 768px)")` and `(min-width: 1024px)` with `useSyncExternalStore` (correct first render). Tests stub `matchMedia`.

### 13.3 Mobile navigation (Req 14.3)

Below 1024 px the header shows the logo and a menu `Button` (icon `Menu`, `aria-label="Abrir menú"`, 44×44) which opens a shadcn `Sheet` from the right. The sheet lists "Inicio (seleccionar escenario)", and, inside a workflow, the three screens with the current one marked `aria-current="page"`. Focus is trapped and returned by Radix. From 1024 px the same items render as an inline `<nav>`, and the `LanguageSelector` and `ThemeSelector` sit in the header. Below 1024 px both selectors are in a "Preferencias" group inside the sheet, so they are reachable in two interactions (menu button, then the control; Req 23.17). The selectors also appear in `StandaloneHeader`, used by `ErrorScreen` and `NotFoundPage` (Req 23.6, 24.6).

### 13.4 Design tokens (Req 13.5)

Defined as CSS variables in `styles/globals.css` (shadcn convention) and mapped in `tailwind.config.ts`.

| Token | Light value | Use |
|-------|-------|-----|
| `--background` | `#FFFFFF` | page |
| `--surface` | `#F8FAFC` (slate-50) | alternating sections |
| `--muted` | `#F1F5F9` (slate-100) | chips, table headers |
| `--border` | `#E2E8F0` (slate-200) | dividers |
| `--navy-900` | `#0B1F44` | header, headings |
| `--primary` | `#1D4ED8` (blue-700) | primary buttons, links |
| `--primary-foreground` | `#FFFFFF` | |
| `--accent-ai` | `#6D28D9` (violet-700) | AI elements |
| `--accent-cyan` | `#0E7490` (cyan-700) | secondary AI accent |
| `--text` | `#0F172A` (slate-900) | body |
| `--text-muted` | `#475569` (slate-600) | secondary text (≥ 4.5:1 on white and slate-50) |
| `--success` / `--warning` / `--danger` | `#15803D` / `#B45309` / `#B91C1C` | states, always with icon and text |
| `--ring` | `#1D4ED8` | focus ring, 2 px offset 2 px |

This table lists the Light values. The Dark values, the additional semantic tokens (card, strong border, header, subtle state backgrounds, overlay, diagram, heading) and the token architecture are in section 23.5. Contrast targets (Req 13.8, 23.14) are enforced by a token-pair contrast test in both themes plus computed-contrast checks in a real browser (section 14.11). Text on `--primary`, `--navy-900`, and `--accent-ai` is white in Light.

Typography: system font stack (`ui-sans-serif, system-ui, "Segoe UI", Roboto, Helvetica, Arial`), no webfont (Req 19.6). Scale: `text-sm 14`, `base 16`, `lg 18`, `xl 20`, `2xl 24`, `3xl 30` (h1 mobile 24, md 30). Line heights 1.5 body, 1.25 headings. Spacing uses the Tailwind 4 px scale; cards use `p-4 md:p-6`, gaps `gap-4 md:gap-6`.

### 13.5 Reusable components

- `Button` (shadcn): variants `default`, `secondary`, `outline`, `ghost`, `destructive`; sizes `default` and `lg`; minimum 44×44 on mobile (`min-h-11`); loading prop shows `Loader2` and sets `aria-busy` and disables.
- `Card` (shadcn): `rounded-xl border bg-card shadow-sm`; interactive variant has `hover:shadow-md` and a visible `focus-visible` ring.
- `Badge` for complexity, criticality and status (always text plus icon).
- `StatePanel`: one component for `loading | empty | error | success` with icon, title, description, optional action, and ARIA role (`status` or `alert`). Used by every async area (Req 13.9, 17).
- `Skeleton` variants: `CatalogSkeleton`, `TemplateSkeleton`, `ReportSkeleton`, `ResultSkeleton`.
- shadcn components installed (A5): `button`, `card`, `input`, `textarea`, `label`, `select`, `tabs`, `sheet`, `alert-dialog`, `dialog`, `badge`, `progress`, `skeleton`, `alert`, `separator`, `tooltip` only if needed. Toasts are not used (live region plus inline alerts instead).

### 13.6 Loading and error states

| Area | Loading | Error | Empty | Success |
|------|---------|-------|-------|---------|
| Catalog | Skeleton cards/rows | Message + "Reintentar" | "Sin resultados" + clear filters | Count + list |
| Templates | Skeleton grid | Message + retry | n/a | Grid |
| Assessment / Generation | Timeline pending state | Error panel + retry + back | n/a | Completion panel |
| Report | Skeleton | Message + retry | n/a | Report layout |
| Generated app | Skeleton + "Generando aplicación…" | Message + retry | n/a | Panel with open/download |
| Architecture, cost | Skeleton | Message + retry (independent per section) | n/a | Diagram / table |

Unexpected render errors are caught by the router `errorElement` (`ErrorScreen`): message, "Volver al inicio" link (Req 17.4). `useAsyncResource` ignores `ABORTED` and exposes `reload()`.

### 13.7 Accessibility checklist built into the design

Landmarks (`header`, `nav`, `main`, `footer`), one `h1` per screen and ordered headings, visible focus ring, accessible names on icon-only buttons (`aria-label`), form errors tied through `aria-describedby`, `aria-current` for steps and nav, live regions, `prefers-reduced-motion`, target size 44 px on mobile, no color-only meaning (icons, text, patterns, line styles). Locale and theme specifics (document `lang`, titles, announcements, contrast in both themes, longest-text layouts) are in section 24.

---

## 14. Testing strategy

### 14.1 Tooling

Vitest (jsdom, plus Vitest `typecheck` mode for type-level tests), React Testing Library, `@testing-library/user-event`, `@testing-library/jest-dom`, `fast-check` (property tests), `vitest-axe` (jsdom accessibility), Playwright (responsive layout at 3 viewports, plus one real-browser run of the blob flow) with `@axe-core/playwright` (computed color contrast) and Playwright's built-in screenshot assertions for the dark theme. Playwright projects cover the Locale × theme matrix (section 14.14) using `locale`, `colorScheme` and stored preferences set through `addInitScript`. Scripts: `test`, `test:watch`, `test:e2e`, `typecheck` (`tsc --noEmit`, strict), `lint`, `build`.

### 14.2 Test infrastructure (`src/test/`)

- `createTestServices(overrides)`: calls `createMockServices` with `latencyMs: 0`, short durations, fixed `seed`, fixed `now`, and optional `failures`. Individual services can be replaced by `vi.fn()` stubs.
- `renderWithProviders(ui, { route, services, initialState, locale = "es", theme = "system", systemDark = false, preferencesStore })`: wraps in `LocaleProvider`, `ThemeProvider`, `LiveAnnouncerProvider`, `ServicesProvider`, `StudioStateProvider`, `PreferenceAnnouncer`, and a memory data router built from the real route table, in the same order as `main.tsx`. Defaults keep every existing Spanish assertion valid.
- Preference test doubles: `createMemoryPreferencesStore(initial)`, `storageFakes.ts` (`createFakeStorage`, `createThrowingStorage(mode: "getter" | "get" | "set" | "quota")`), and `colorSchemeMock.ts` (`setSystemDark(boolean)` fires `change` on registered `matchMedia` listeners, supports legacy `addListener`).
- `localeFixtures.ts`: `LOCALES`, `tFor(locale)` (a translator for assertions without literal duplication), and the longest-text fixture ids per Locale.
- Fake timers: `vi.useFakeTimers()`, with `await vi.advanceTimersByTimeAsync(ms)` or helper `runSimulationToEnd()`.
- `matchMediaMock(width)` for `useBreakpoint` and reduced motion. `urlMock` for `URL.createObjectURL/revokeObjectURL`. `windowOpenMock`.

### 14.3 Unit tests (maps to Req 20)

| Area | Cases (Req) |
|------|-------------|
| Mock services | Async return, latency with fake timers, success shape, `once` and `always` failure, typed error shape, abort before/during, determinism (20.1) |
| `filterLegacyApplications` | each filter alone, combined, search case-insensitive, whitespace-only, regex metacharacters literal, clear, empty result (20.4, edge 1, 2) |
| `validateCustomRequirements` | every rule at min−1, min, max, max+1; whitespace-only; duplicates case-insensitive; "other" domain; list item counts (20.5, edge 7) |
| `simulationReducer` | valid transitions, invalid ignored, stale `runId`, retry resumes at failed step, final-step failure retry (20.8, edge 12) |
| `newAppReducer` and `modernizationReducer` | source switch clears artifacts (edge 10), draft retained when mode changes, selection replaced (20.3) |
| `escapeHtml`, `serializeJsonForScript` | `<script>`, quotes, ampersands, `</script>`, U+2028 (20.9, edge 6) |
| `buildDocument` / HTML service | doctype, `lang`, viewport, title contains escaped name, no external references, ≥3 views, per-template differences for 8 templates and custom, determinism, size limit (20.9) |
| Architecture generator | required layers, Cognito/Bedrock conditional, RDS vs DynamoDB mapping per template and domain, determinism, no error for 8 templates and custom (20.10) |
| `layoutDiagram` | no node overlap, all connections routed, mobile and desktop modes |
| Cost calculator | totals equal sum of rows, non-negative, determinism, cheaper region, equal-total case with injected pricing, percent math (20.11). Money text per Locale is tested in section 14.12 |
| `blobUrlRegistry` / launcher | Blob type `text/html`, `window.open` once on double click, `opener` cleared, blocked fallback, revoke after delay with fake timers, revoke on unmount and on html change, download (20.14) |
| Content constants | No region labeled as Chile, both notices present in every Locale, exact `es` disclaimers imported from the `es` dictionary (20.12, A17) |

### 14.4 Component tests (RTL)

Scenario cards (keyboard, click), `StepIndicator`, `MobileNav` (open, focus trap, escape), `CatalogToolbar` with filters and sheet on mobile, `LegacyAppCard`/`Table` selection and hidden-selection notice, `TemplateGrid`, `CustomRequirementsForm` (blur validation, submit with focus on first invalid field, ARIA wiring, counters, add/remove rows), `ProgressTimeline` (statuses with text, `aria-current`), `SimulationErrorPanel`, `ReportPlaceholder` (labeled as placeholder), `GeneratedAppPanel` (open, blocked alert, download), `ArchitectureDiagram` (text alternative, legend, mobile stacked), `CostTable` and `CostCardList` (totals, highlight text, equal case), `StatePanel` variants.

### 14.5 Property-based tests (`fast-check`, Req 20.16)

| Property | Subject |
|----------|---------|
| Invariant: result ⊆ input, every result matches all filters | `filterLegacyApplications` |
| Idempotence: filtering a filtered list with the same filters is unchanged | filtering |
| Round-trip: clearing filters returns the original list | filtering |
| Invariant: total = Σ rows, all amounts ≥ 0, `diff` consistent | cost calculation |
| Determinism: same input gives identical output | cost, architecture, HTML |
| Invariant: escaped output never contains an unescaped `<`, `"`, or raw `</script` | `escapeHtml`, `serializeJsonForScript` |
| Invariant: any action sequence keeps the simulation state valid (percent monotonic, at most one step in-progress, steps before the current are completed) | `simulationReducer` |
| Idempotence: re-applying a stale or invalid action does not change the state | reducers |
| Trim/normalize idempotence | `toCustomRequirements` |

### 14.6 Integration tests (user journeys, fake timers)

All run against the real route table, real mock services (`latencyMs: 0`, short durations), and Testing Library `user-event` with `advanceTimers`.

**J1. Modernization, happy path (Req 20.6)**
1. Render `/`. Scenario selector shows both options. Click "Quantum App Modernization".
2. Modernization-0 shows skeleton, then 15 apps and the count. Search "cobol", count updates. Apply technology and complexity filters, then clear.
3. "Iniciar evaluación" is disabled. Select an app. It is enabled. Change selection, previous one is replaced. Hide it with a filter and see the hidden notice. Clear filters.
4. Click "Iniciar evaluación". Modernization-1 starts automatically. Advance timers: 8 steps run in order, statuses and percent change, activity messages mention the app name and change per step, live region announces step changes.
5. After step 8 the completion state shows, then within 2 s the app navigates to Modernization-2. Report shows application data, status "Completado", metadata (report id, local timestamp, duration, "simulado"), and the placeholder label.
6. Click "Reiniciar". Selector appears, state is reset (selecting Scenario A again shows no selection and empty filters).

**J2. New application from a template (Req 20.7)**
1. From `/` choose Scenario B. New App-0 lists the 8 templates. "Generar" is disabled. Select "CRM", enabled.
2. Click "Generar". New App-1 runs 10 steps. Messages reference "CRM". Auto-navigates to New App-2.
3. New App-2 shows skeletons then both sections. Click "Abrir aplicación": Blob created with type `text/html`, `window.open` called once, `opener` cleared. Double click opens once. After 30 s (fake timers) the URL is revoked.
4. Architecture shows CloudFront, Amplify, S3, API Gateway, Lambda, RDS, Cognito, Bedrock for CRM, plus service list and relationship list. Cost section shows both region labels exactly, both disclaimers, totals equal to the sum of rows, and the cheaper region labeled.
5. Click "Reiniciar". Back at `/` with reset state.

**J3. New application from custom requirements (Req 20.7)**
1. Choose Scenario B, switch to "Aplicación personalizada". Submit empty form: all errors shown, focus on name. Enter a name with `<script>alert(1)</script>`; fill the other fields validly (includes a feature "Asistente con IA" and two user types).
2. Switch to a template and back: values retained. Submit. New App-1 shows the custom name in the messages (escaped as text).
3. New App-2: generated HTML (read through the mocked Blob) contains the escaped name and no executable script from user text, includes domain, features, and user types. Architecture includes Cognito and Bedrock. Cost renders.
4. Go back (browser back) to New App-0, change source to a template: previously generated result is cleared (edge 10).

**J4. Failure and retry (Req 20.8)**
- Assessment with `failures: [{ target: "assessment", stepId: "evaluate-rules", mode: "once" }]`: step 5 shows "Error", error panel with "Reintentar" and "Volver". Retry resumes from step 5 without repeating steps 1 to 4, then completes.
- Generation with the final step failing (`prepare-cloud-architecture`): retry runs only step 10 (edge 12).
- Catalog failure: error with retry, retry loads the list.
- New App-2: HTML failure shows a retry for that section only, the architecture is still displayed.

**J5. Navigation (Req 20.2)**
- Each of the 6 routes renders when state is valid, document title and focus on `h1` are correct.
- Direct entry to Modernization-1, Modernization-2, New App-1, New App-2 with empty state redirects to screen 0 with an explanatory message.
- Unknown route shows not-found with a link to `/`.
- "Volver al inicio" while running opens the confirm dialog. Cancel keeps running. Confirm aborts (no pending timers: `vi.getTimerCount() === 0`) and returns to `/` with reset.
- Back and forward after completion do not rerun and do not auto-navigate (D13).
- StrictMode render starts exactly one simulation (edge 4).

**J6. Accessibility (Req 20.15)**: `vitest-axe` on all 6 screens and the not-found and error screens, in loaded, loading and error states.

**J7. Responsive (Req 20.13)**
- jsdom with `matchMedia` stubs at 375, 768 and 1280: header menu vs inline nav, catalog cards vs table, filter sheet vs inline, cost cards vs table, diagram stacked vs SVG, timeline layout class assertions.
- Playwright at 320, 375, 768, 1024, 1440 and 2560: no horizontal overflow on every screen (`scrollWidth <= clientWidth`), current step visible without scrolling on the simulation screens, tap targets ≥ 44 px on mobile, diagram not clipped.
- Playwright also opens the generated app in a real new tab and checks that it renders and that its search and navigation work.

**J8. Static checks**: guard test that no file under `pages`, `components`, `layouts`, `hooks`, `state` imports from `mocks/` or `services/mock/`; bundle check that no external URL appears in `dist` (Req 19.6, 19.7). New guards for Requirements 23 to 29: storage access only in `preferences/`, `Intl` and `toLocale*` only in `i18n/`, no raw colors outside `styles/` and the generated-app stylesheet, no dictionary imports outside `i18n/catalogs.ts`, no Spanish literals in `services/`, `domain/` and `mocks/` (section 14.8 to 14.12).

**Journey parametrization.** J1 to J4 keep their Spanish literal assertions in the default `es` run, which is the existing test architecture. They are also run under `describe.each(LOCALES)` with assertions through `tFor(locale)`, and J1 to J3 additionally run with the theme preference `dark` (matrix of Req 20.25 and 29.1 to 29.3, section 14.14).

### 14.7 Coverage targets

Domain and services ≥ 90 % statements. `i18n/` and `preferences/` ≥ 95 %. Components and pages ≥ 80 %. Every Requirement 20 criterion maps to at least one named test (traceability table is produced in the tasks phase).

### 14.8 Dictionary, message and fallback tests (Req 20.19, 24.11, 24.12, 25)

- **Completeness** (`content/locales/__tests__/catalogs.test.ts`). Flatten each dictionary and compare with `es`: no missing key, no extra key, no empty text (after trim), identical plural shape (`one` and `other` present), identical placeholder names and kinds. Identical text across Locales is allowed (brand names, A24). The test fails with the list of offending keys per Locale.
- **Grammar**: every message parses with the placeholder grammar (section 19.4), has balanced braces, and contains no HTML tags.
- **Static key references**: iterate every data module (legacy apps, templates, step definitions, activity descriptors, architecture and cost catalogs, error codes, validation codes, layers, domains) and assert that each referenced key resolves to non-empty text in all three Locales and that each `ServiceErrorCode` and `ValidationCode` has an `errors.*` key.
- **Generated-app catalogs**: the same completeness checks for the generated-app catalogs of each blueprint and the common catalog (section 22.2).
- **Type-level tests** (`*.test-d.ts`, run by `vitest --typecheck` and part of `typecheck`): an unknown key, a missing parameter, a wrong parameter type, an extra parameter, a key missing in `en` and a plural message without `other` each fail to compile (`@ts-expect-error` assertions).
- **Typed interpolation** (runtime): each placeholder kind formats with each Locale's formatters. User text containing `<script>`, `&`, quotes, braces and `{name}` is inserted as plain text, once, without re-interpolation. `{{` and `}}` produce literal braces. A missing parameter returns an empty string for the placeholder and calls `onMissing` (the test setup makes `onMissing` throw).
- **Plurals**: for counts 0, 1, 2, 5, 21 and 1 000 000, the selected form equals the category from `Intl.PluralRules` of the Locale (for example `pt-BR` treats 0 as `one`). Each count-dependent message exists for every category the Locale can return, or falls back to `other`.
- **Fallback**: with a test catalog where `en` lacks a key, `t(key)` returns the `es` text and reports it, never the key. An unknown error code resolves to `errors.generic` (Req 25.12). A message with no `es` entry cannot compile.

### 14.9 Locale switching and workflow preservation (Req 20.20, 24.18, 25.7 to 25.9, 28.6)

Integration tests use the real route table, fake timers and the keyboard-operated `LanguageSelector`.
- **State kept**: on each workflow screen set up route, search text, filters, selection, custom form values and touched flags, an open confirmation dialog, mode and scroll position. Switch `es → en → pt-BR → es`. Assert that every value is unchanged, that texts changed, that the route and open dialog are unchanged, that `document.documentElement.lang`, the title and the visible plural/format text follow, and that focus stays on the selector.
- **User text untouched**: a Spanish custom name shown in `en` and `pt-BR` stays identical in the Studio (Edge case 19).
- **Running simulation**: start the assessment, advance to step 3, record `runAssessment` call count, `vi.getTimerCount()`, percent, current step and statuses. Switch Locale. Without advancing timers assert that the step name, activity message, progress text and status labels are in the new Locale and that call count, timer count, percent and statuses are unchanged. Advance to completion and compare the recorded sequence of activity descriptors with a control run that never switched: deep equal (Req 25.9). Assert that the live-region log contains no earlier message again, that new announcements are in the new Locale, and that auto-navigation fires at the same fake time as the control run. Repeat for generation.
- **Failure**: inject a failure at step 5 (assessment) and at the final step (generation), switch Locale, assert the error text is in the new Locale and the state is still `failed`, then retry and assert it resumes at the failed step without repeating earlier steps (Edge cases 12 and 17).
- **Rapid switching**: ten alternating Locale and theme changes leave the last choice applied, a single simulation, no cancelled timers and no extra service call (Edge case 21).
- **Hook guard**: a test fails if `useSimulationRunner` effects re-run when the translator changes (spy on `runAssessment`), and a lint rule forbids `key={locale}` and `key={theme}`.

### 14.10 Preference persistence and storage fallback (Req 20.21, 28)

- `PreferencesStore` unit tests with a fake `Storage`: valid, missing, unknown and wrong-type values give defaults (`system`, `es`); writes use only the two keys and only enumerated values; nothing else is written.
- Failure modes through `createThrowingStorage`: the `window.localStorage` getter throws `SecurityError`, `getItem` throws, `setItem` throws, quota exceeded, storage `undefined`. In every case the app mounts without an error, the selection works for the page session and defaults apply at the next mount (Edge case 16).
- Reload simulation: unmount, mount a fresh provider tree on the same fake storage, and assert that the preferences are restored and that the workflow state is empty and guarded screens redirect (Req 28.7).
- Return to the selector and restart keep preferences (Req 28.8).
- Whole-app guard: spy on `Storage.prototype.setItem`, `removeItem` and `clear`, and make `sessionStorage`, `indexedDB`, `document.cookie` and `caches` throw if touched. Run J1 to J3 in all Locales and assert that only the two allowed keys with allowed values were written and that nothing else was used (Req 28.1 to 28.3). The existing "no browser storage" assertions are replaced by this assertion (Req 29.7).
- No cross-tab sync (A20): dispatching a `storage` event changes nothing and cannot reset a workflow.

### 14.11 Theme tests (Req 20.17, 23)

- `resolveTheme` property test: `light` and `dark` ignore the system value, `system` follows it, and `matchMedia` missing resolves to Light.
- `ThemeProvider` with `colorSchemeMock`: a system change event updates `html.dark`, `data-theme` and `color-scheme` with no remount and no user input when the preference is `system`, and changes nothing when it is `light` or `dark` (Edge case 20). The legacy `addListener` API and an absent `matchMedia` are covered. The listener is removed on unmount.
- Immediate switching: right after the selection event, with no timers advanced, the document attributes are already updated (supports the 100 ms budget of Req 23.8). A Playwright timing check measures event-to-next-frame below 100 ms.
- `ThemeSelector`: arrow keys move within the radio group, Space or Enter selects, `aria-checked` reflects the selection, the selected option has a check icon, the accessible name is in the Active_Locale, focus stays after selection, and the polite announcement names the new theme in the Active_Locale.
- **Initial theme** (Req 23.12): call `initializePreferences()` with stubbed storage and `matchMedia`, assert `data-theme`, `html.dark` and `color-scheme` before any render for the full matrix: stored `light | dark | system | invalid | missing | throwing` × system `light | dark`. `bootstrapPreferences()` is tested to return the published snapshot when it exists and to call `initializePreferences()` (and nothing else) when it does not, and to contain no theme or DOM logic. A smoke test executes the built pre-paint script in an isolated context and checks that it only produces the output of `initializePreferences()`. There is no second implementation to compare. A Playwright test installs a `MutationObserver` with `addInitScript`, loads the page with each `colorScheme` and stored value, and asserts that the first recorded theme equals the final one, which also proves no flash.
- **Tokens**: parse `globals.css` (imported with `?raw`): the `:root` and `.dark` blocks define the same token names. A pure test computes the contrast of the declared pairs in both themes: text on background, surface, card and muted at least 4.5:1, muted text at least 4.5:1, primary foreground on primary, state color on its subtle background, header foreground on header background at least 4.5:1, and strong border, focus ring and diagram strokes against their backgrounds at least 3:1.
- **Token usage guard**: a static test fails on hex colors, `rgb()` or `hsl()` literals and Tailwind palette utilities (`bg-white`, `text-slate-*`, `border-gray-*`, and similar) in `src/**/*.tsx` outside `styles/` and the generated-app stylesheet (Req 23.15).
- **Reduced motion**: the theme change applies no transition in any setting. A style test asserts that no rule animates `background-color` or `color` on `:root` or `body` for theme switches.

### 14.12 Locale-aware formatting tests (Req 20.18, 26)

- **Table-driven fixtures** per Locale (`es`, `en`, `pt-BR`) with fixed inputs and explicit `timeZone`: date-time (ISO input, spelled month, no numeric-only date), integer and decimal numbers (0, 999, 1000, 1234.56, 1234567.89), money from cents (0, 5, 99, 100, 123456, 100000000) with two decimals and the `USD` code, percent with fixed fraction digits, durations (850 ms, 1 s, 30 s, 65 s, 1 h), lists, plural categories and collation (ñ, ç, accents, case). Expected strings are compared after normalizing no-break and narrow no-break spaces, because ICU versions differ.
- **Separators** (Req 26.3): `1000` and `1234.56` show a thousands separator in all three Locales (`1.000` in `es` and `pt-BR`, `1,000` in `en`). The expected values come from the provisional policy ("always grouped", pending A18). The table is parameterized by the `FOUR_DIGIT_GROUPING` policy, so the A18 decision changes one constant and one expected-value table, with no component or dictionary test changes.
- **No captured Locale**: call `createFormatters` for `es` and `en` alternately and assert each output, which fails if a module-level formatter captured one Locale. `useFormatters` returns new text immediately after a Locale switch.
- **Consistency** (property tests, Req 26.7): for random lists of integer cents, the displayed total equals the sum of the displayed rows (parsed back) and the displayed difference equals the difference of displayed totals, in every Locale.
- **Locale neutrality of services and state** (Req 25.11, 26.6): every service method gives deep-equal results under each Active_Locale, states and service outputs contain only ISO date strings and numbers, and the guard test finds no Spanish literals in `services/`, `domain/` and `mocks/`.

### 14.13 Generated HTML localization tests (Req 20.22, 27)

- **Per Locale × (8 templates + custom)**: `<html lang>` equals the Generation_Locale, UTF-8 is declared, `color-scheme` is light, no `prefers-color-scheme` rule exists, no external reference exists (existing scan), and the visible text, accessible names, table headers, validation messages, the mock-application banner and the domain label come from the catalog of that Locale.
- **No foreign text**: extract text nodes, attributes and dataset text, and assert that none of them equals text that exists only in another Locale's catalogs, except user text, AWS names and technical identifiers.
- **User text**: names with `<script>`, `&`, quotes and a Spanish sentence appear unchanged and escaped in all three Locales (Edge cases 6, 19, 22).
- **Determinism**: the same request twice is byte-identical, and the three Locales produce different documents for the same source (Req 27.10).
- **Runtime formatting**: load each document with jsdom scripts enabled (using the `jsdom` package that the Vitest environment already installs) and assert that dates, numbers, percentages and money rendered by the runtime equal `createFormatters(locale)` for sample values.
- **Retention journey** (Req 27.1, 27.2, 27.8, 27.11, Edge case 18): start generation in `en`, switch to `pt-BR` while running, inject a failure and retry, complete, switch to `es`. Assert that `generateApplication` was called once with `locale: "en"`, that `generationLocale` is `en`, that the Blob content, the `srcdoc` of the preview and the downloaded content are byte-identical with `lang="en"`, and that the New App-2 language row shows the native name in the Active_Locale. Switch theme and Locale on New App-2 and assert there is no new request and the HTML is unchanged. Restart and generate in `pt-BR` to assert the new capture.
- **Theme independence**: with Studio dark and OS dark (Playwright `colorScheme: "dark"`), open the application in a new tab, as a downloaded file and in the preview iframe, and assert a light computed background and `color-scheme: light` in each.

### 14.14 Visual, responsive and accessibility tests in both themes, and regression (Req 20.23 to 20.25, 29)

- **Matrix**: three Locales × two themes. Playwright runs, for each of the eight screens (six workflow screens, not-found and error): no horizontal overflow at 320, 768 and 1024 px, tap targets of at least 44 px on mobile, and `@axe-core/playwright` (including `color-contrast`) at 320 and 1280 px. jsdom `vitest-axe` runs on the same screens in the loaded, loading and error states for structure and ARIA, but not for color contrast, which jsdom cannot compute.
- **Longest text**: the fixtures with the longest translated names and descriptions of each Locale are loaded, and Playwright asserts no clipped or overlapping text at 320 px (Req 24.20, Edge case 23).
- **Component states in both themes** (section 23.6): focus (keyboard), hover, selected, disabled, error, loading skeleton (with `page.clock` frozen so latency timers do not fire), alert, dialog, sheet, table, diagram and preview frame are captured with screenshot assertions in `es` at 375 and 1280 px, in Light and Dark. Snapshots are reviewed on change.
- **Regression**: J1 to J4 run for every Locale and J1 to J3 for both themes (Req 20.25). Tests that depended on Spanish literals, Spanish service messages, `content/es` imports or the absence of storage are updated to the new contracts and keep their behavioral assertions (Req 29.7): `ServiceError.message` assertions become `code` and `params` assertions, `utils/format` tests move to `i18n/formatters`, and the storage assertions become the allowed-keys assertion.

---

## 15. Build, tooling and deployment

- **Dependencies** (decision D11): runtime `react`, `react-dom`, `react-router-dom`, `lucide-react`, shadcn/ui peers (`@radix-ui/*` per component used, `class-variance-authority`, `clsx`, `tailwind-merge`, `tailwindcss-animate`). Dev: `vite`, `@vitejs/plugin-react`, `typescript`, `tailwindcss`, `postcss`, `autoprefixer`, `eslint` with `typescript-eslint` and `eslint-plugin-react-hooks` and `eslint-plugin-jsx-a11y`, `vitest`, `jsdom`, `@testing-library/*`, `fast-check`, `vitest-axe`, `@playwright/test`, `@axe-core/playwright`. No i18n, theme or date-formatting library is added (D16, D25).
- **Strictness**: `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`, `exactOptionalPropertyTypes` off (shadcn compatibility), path alias `@/*`. `any` is forbidden by lint; a justified `// eslint-disable-next-line` with a comment is the only exception (project rule).
- **Build**: `vite build` produces static assets, route chunks via lazy routes, the HTML generator in its own chunk. That chunk also holds the generated-app catalogs for all three Locales (D19). The three Studio dictionaries are in the main bundle (Req 24.5). The pre-paint entry `src/preferences/prepaint.ts` is built as a separate same-origin classic script and referenced from `index.html` with a blocking `<script>` in `<head>`, before the stylesheet link (D20). It contains no logic of its own, only the shared `initializePreferences()`. No environment secrets, no `.env` use.
- **Hosting**: AWS Amplify Hosting static site with a single-page-app rewrite (all paths without a file extension rewrite to `/index.html` with status 200, Req 19.4). Configured in the Amplify console or `amplify.yml`/redirects file. This design does not deploy or change any AWS resource. Any deployment will be requested separately and only after your confirmation.
- **Security**: no credentials in source. CSP for the Studio itself can be added through Amplify headers (`default-src 'self'`; `frame-src 'self'`, since the preview uses `srcdoc`), proposed for the tasks phase. The bootstrap is an external same-origin script, so `script-src 'self'` needs no inline hash. The Studio shell uses no inline `<script>`.

---

## 16. Requirements traceability (summary)

| Requirement | Design section |
|-------------|----------------|
| 1 Technology and constraints | 1, 2, 7, 15 |
| 2 Scenario selection | 3.1, 8.1 |
| 3 Navigation and restart | 3 |
| 4 Catalog | 6.2, 7.4, 8.2 |
| 5 Assessment simulation | 5, 8.4 |
| 6 Report placeholder | 8.5 |
| 7, 8 Template and custom form | 8.3, 7.4 |
| 9 Generation simulation | 5, 8.4 |
| 10 Generated app | 9, 10 |
| 11 Architecture | 6.5, 11 |
| 12 Cost comparison | 6.6, 12 |
| 13 Visual design | 13.4, 13.5 |
| 14 Responsive | 13.1 to 13.3, 8.4, 11.3, 12.2 |
| 15 Mock services | 7 |
| 16 State management | 4 |
| 17 States and live regions | 5.3, 8.4, 13.6 |
| 18 Accessibility | 3.4, 13.7 |
| 19 Non-functional | 3.1, 10.5, 15 |
| 20 Testing | 14 |
| 21 Deliverables scope | This document |
| 22 Data structures | 6, 7.2 |
| 23 Theme management | 18, 23, 24, 13.4, 14.11 |
| 24 Multilingual support | 18, 19, 24, 8.2, 3.4, 14.8, 14.9 |
| 25 Locale-neutral contracts | 20, 5, 6, 7, 14.9, 14.12 |
| 26 Locale-aware formatting | 21, 12.1, 8.5, 14.12 |
| 27 Generated application localization and theme independence | 22, 9, 10, 14.13 |
| 28 Persistence boundaries | 18.3 to 18.5, 14.10 |
| 29 Backward compatibility and regression | 14.14, 14.6 |

## 17. Open items carried to the tasks phase

1. Final copy for all Spanish strings and the 15 legacy applications.
2. Final mock price table values (kept illustrative and reviewed against public price ratios).
3. Contrast verification of each token pair.
4. Amplify rewrite and header configuration (no deployment without your confirmation).
5. Final `en` and `pt-BR` copy for every dictionary and for the generated-app catalogs. The provisional `en` and `pt-BR` disclaimer and regional-alternative wording depends on A17.
6. Decisions D19 (two kinds of dictionaries) and D20 (single theme-initialization module) are recorded as clarified after review.
7. Pending A17, A18, A20, A21, A22 and A24 (section 0.1) stay open. Their isolation points are listed there.

### Architectural risks added by Requirements 23 to 29

| ID | Risk | Mitigation in this design |
|----|------|---------------------------|
| D-R1 | The pre-paint script is blocked, fails to load, or is absent (for example in the dev server or in tests), which could leave a wrong first frame. | `bootstrapPreferences()` calls the same `initializePreferences()` before the first React render when no snapshot exists. Only the pre-paint timing differs, never the result. |
| D-R2 | Startup-loading scope is misread: generated-app dictionaries in the lazy chunk could be taken as breaking Req 24.5. | D19 states that Req 24.5 covers the Studio interface dictionaries only. The two kinds are separate in structure, bundle and tests. |
| D-R3 | Custom type-level message typing slows the TypeScript compiler as the dictionary grows. | Keys are generated from nested objects once in `i18n/keys.ts`. A type-check time budget is part of the build check. If it becomes a problem, a generated `keys.d.ts` replaces the derived type without changing the API. |
| D-R4 | `Intl` output differs between ICU versions (spaces, `useGrouping: "always"` support). | Tests normalize spaces. A feature check with a `formatToParts` fallback in `formatters.ts` covers older engines (section 21.3). |
| D-R5 | Dark-theme states missed in rarely visited states (error, skeleton, overlays). | Component state table (section 23.6) is mapped to screenshots and axe runs in both themes. |
| D-R6 | A locale re-render of a large list costs more than 100 ms (Req 24.7). | Catalog lists are 15 items. Translators are memoized per Locale. A Playwright timing test guards the budget. |
| D-R7 | Pseudo-complete translations hide poor wording. | Catalog completeness is mechanical only. Wording review of `en` and `pt-BR` by a fluent reviewer is a release step, not an automated check. |


---

## 18. Preferences, providers and public hooks (Req 16.9, 16.10, 23, 24, 28)

Sections 18 to 24 are the cross-cutting architecture for Requirements 23 to 29. Sections 1 to 17 reference them where behavior changes.

### 18.1 Provider hierarchy and responsibilities

Composition order, outermost first (also shown in section 1.3):

| # | Provider | Owns | Depends on | Re-renders consumers when |
|---|----------|------|------------|---------------------------|
| 0 | `bootstrapPreferences()` (function, not a component) | Makes the initial `UserPreferences`, `ResolvedTheme` and the `PreferencesStore` available to React. It returns the snapshot published by `initializePreferences()` (or calls it if none exists). It resolves no theme and touches no DOM | `preferences/` | never (runs once) |
| 1 | `LocaleProvider` | Active_Locale, the memoized `Translator` and `Formatters` for that Locale, `<html lang>`, persistence through the store | store, `i18n/` | the Locale changes |
| 2 | `ThemeProvider` | Theme_Preference, Resolved_Theme, OS `prefers-color-scheme` subscription, `<html>` theme attributes, persistence through the store | store | the preference or the resolved theme changes |
| 3 | `LiveAnnouncerProvider` (existing) | Visually hidden polite and assertive regions, `announce(message)` | none (it receives already-resolved text or a descriptor plus a translator getter) | never for consumers (stable API) |
| 4 | `ServicesProvider` (existing) | The `Services` container | none. Services are Locale-neutral (Req 15.12) | never |
| 5 | `StudioStateProvider` (existing) | Workflow state only (section 4) | none. No preference state | workflow actions |
| 6 | `PreferenceAnnouncer` (component, renders `null`) | Announces Locale and theme changes in the new Locale | 1, 2, 3 | n/a |
| 7 | `RouterProvider` | Route table, guards, `errorElement` | all above | location changes |

Rationale for the order:
- Locale first because every other layer, including the announcer wrapper, `ErrorScreen`, guards and the router, may need translated text.
- Theme second and separate from Locale so that a theme change re-renders only the few theme consumers (the selector and a few `useTheme` readers), because components style themselves with CSS variables (section 23.5). A Locale change re-renders translated components only, and never remounts (no `key={locale}`).
- Workflow state sits below both so that preference changes cannot reach reducers (Req 16.10, 28.6).
- Errors thrown by routes are caught by `errorElement`, which renders inside all providers, so the error screen has translations, theme and selectors (Req 23.6, 24.6).

### 18.2 Public hooks and APIs

| API | Returns | Used for |
|-----|---------|----------|
| `useLocale()` | `{ locale: Locale; setLocale(next: Locale): void; locales: readonly LocaleInfo[]; info: LocaleInfo }` | Language selector, `lang` attributes, generation capture |
| `useT()` | `TFunction`: callable `t(key, params?)`, plus `t.message(descriptor)`, `t.error(errorOrIssue)`, `t.locale` | Every translated string. Identity changes only when the Locale changes |
| `useFormatters()` | `Formatters` for the Active_Locale (section 21.2) | Dates, numbers, money, percent, durations, lists, collation, plural category |
| `useTheme()` | `{ preference: ThemePreference; resolved: ResolvedTheme; setPreference(next): void }` | Theme selector and the few components that need the resolved theme in JavaScript |
| `useAnnounce()` (existing) | `announce(textOrDescriptor, politeness?)` | Resolves descriptors with the latest translator at send time |
| `createTranslator(locale)`, `createFormatters(locale)` | Pure factories from `i18n/` | HTML generator, tests, services that need none |

`LocaleInfo` is `{ id: Locale; nativeName: string; intlTag: string }` (section 19.1). The provider values are memoized so unrelated renders do not change identity. `TFunction` is a stable object per Locale, so `useEffect` dependency arrays that include it re-run only on a Locale change, and workflow effects (runner, request effects) must not include it (section 5.3, rule item 9).

### 18.3 Preferences store (`src/preferences/`)

```ts
interface PreferencesStore {
  read(): UserPreferences;                      // validated, defaults for anything invalid or unreadable
  writeTheme(value: ThemePreference): void;     // never throws
  writeLocale(value: Locale): void;             // never throws
  subscribe?(listener: (next: Partial<UserPreferences>) => void): () => void;   // optional, A20 extension point
}
declare function createPreferencesStore(access?: () => Storage | undefined): PreferencesStore;
```

- Keys: `quantum-studio.theme` and `quantum-studio.locale`. Values are plain enumerated strings (D21). No other key is ever written (Req 28.1).
- Every storage access (including the `window.localStorage` property read, which can throw) is inside `try/catch`. Reads validate against the enumerations and return the default for missing, unknown or wrong-typed values. Writes swallow errors (blocked, full, disabled). The store keeps the last value in memory, so selection works for the page session when persistence fails and defaults apply at the next load (Req 28.5).
- `sessionStorage`, IndexedDB, cookies and Cache Storage are never used (Req 28.2). Lint and a runtime test enforce it (sections 1.2 and 14.10).
- The store is created in `main.tsx` and injected into both providers as a prop. Tests inject a memory or throwing store. A real remote preferences API could replace it behind the same interface.
- Workflow state is never written to the store. Returning to the selector or restarting resets workflow state and leaves preferences untouched (Req 28.8).

### 18.4 Bootstrap and first render

`bootstrapPreferences()` runs before `createRoot().render()`. It only makes the initial values available: it returns the snapshot that `initializePreferences()` already published (stored preferences, Resolved_Theme, system preference), or calls `initializePreferences()` once if no snapshot exists. It contains no theme resolution and no DOM code. Both providers take their first state from that snapshot, so the first render equals the DOM and no provider effect changes attributes at mount. Responsibilities per layer are in section 23.3.

### 18.5 Cross-tab behavior (A20, pending)

Default: no synchronization. Each tab reads preferences once at load and keeps its own in-memory choice afterwards (Req 28.9). `PreferencesStore.subscribe` is defined but the default store returns a no-op unsubscribe and registers no `storage` listener. If A20 is approved, an adapter listens to `storage` events and calls `setLocale` or `setPreference` only. Those calls cannot reset a workflow because workflow state does not depend on them.

### 18.6 Announcements

`PreferenceAnnouncer` watches the Active_Locale and the Theme_Preference and Resolved_Theme. After the first render, when one of them changes, it sends one polite announcement resolved with the translator of the **new** Locale (section 24.3). It is a component instead of provider logic so the providers stay pure and so that an OS-driven theme change is also announced (Req 23.19, 24.16).

### 18.7 Invariants

1. A preference change never changes the route, workflow state, form values, dialogs or timers.
2. No component is remounted because of a preference change.
3. Preferences are the only values read from or written to browser storage.
4. `lang`, theme attributes and storage are applied by `initializePreferences()` at startup and by the providers afterwards, through the same shared helpers. Components call `setLocale` and `setPreference`.

---

## 19. Localization architecture (Req 24, 25.4, 25.12)

### 19.1 Canonical types and locale registry (`src/i18n/locales.ts`, `types/i18n.ts`)

- `Locale = "es" | "en" | "pt-BR"` and `LOCALES` as a readonly tuple. `DEFAULT_LOCALE = "es"`, which is also `FALLBACK_LOCALE`. `isLocale(value: unknown): value is Locale` is the only validator.
- Registry:

| Locale | `nativeName` | `intlTag` | `<option lang>` |
|--------|--------------|-----------|-----------------|
| `es` | Español | `es-CL` | `es` |
| `en` | English | `en-US` | `en` |
| `pt-BR` | Português (Brasil) | `pt-BR` | `pt-BR` |

- `intlTag` is used only for `Intl`. The `Locale` value is used for the `lang` attribute and storage. The initial Locale never comes from `navigator.language` (Req 24.4).

### 19.2 Dictionary structure

```
src/content/locales/
├─ es/        index.ts  common.ts  shell.ts  scenarios.ts  modernization.ts  newapp.ts
│             workflow.ts  activity.ts  errors.ts  architecture.ts  cost.ts  a11y.ts
├─ en/        (same file names)
└─ pt-BR/     (same file names)
```

| File | Content |
|------|---------|
| `common` | buttons, labels, status words, generic empty, loading and success states, brand names |
| `shell` | header, navigation, footer, step indicator, preference selectors, route titles |
| `scenarios` | scenario cards (keys `scenarios.<id>.title`, A24) and descriptions |
| `modernization` | catalog screen, filters, the legacy application records (`catalog.apps.<id>.name`, `.description`), complexity and criticality labels, report screen |
| `newapp` | source screen, template records (`templates.<id>.name`, `.description`), form labels, placeholders, business-domain labels, result screen |
| `workflow` | step names and descriptions per `StepId`, step status text, progress text, completion and failure panels, leave confirmation |
| `activity` | activity messages per step and sequence position |
| `errors` | `errors.service.<code>`, `errors.validation.<code>`, `errors.generic`, boundary and not-found text |
| `architecture` | service category and description, per-template responsibilities, layer titles, connection labels, rationale, summary, legend |
| `cost` | region suffix, notices, usage-profile labels, assumptions, basis texts, table labels, highlight text |
| `a11y` | announcements, accessible names, text alternatives |

Rules:
- `es/*` files are the canonical source: plain nested objects with `as const`, so every leaf keeps its literal text type. `en/*` and `pt-BR/*` are declared against the structure derived from `es` and must not add or omit a key.
- A leaf is a `string` or a plural object `{ one, other, many? }`. Messages are plain text with the placeholder grammar of section 19.4. No HTML, no Markdown. Emphasis or links are composed in components from separate keys.
- Dictionaries contain no logic, no formatting code and no business rules (they are data), and no technical names that the Studio must not translate. AWS service names, region names and codes, technology and version names, and route paths are never dictionary values. They are passed as parameters or come from data modules. The exception is the brand keys (`brand.studio`, and the scenario titles, A24), whose values are the product names.
- All three Studio interface dictionaries are statically imported by `i18n/catalogs.ts` and included in the main bundle, so they are loaded at application startup. Switching Locale loads nothing and waits for no network request (Req 24.5). This startup-loading rule covers these Studio dictionaries only. The generated-application dictionaries are a different kind (section 22.2, D19).

### 19.3 Keys and compile-time parity

- `Messages` is the widened structure of the `es` object (string leaves become `string`, plural leaves become `PluralMessage`). `type CatalogOf = Record<Locale, Messages>` in `i18n/catalogs.ts` forces `en` and `pt-BR` to match the structure exactly, so a missing key, an extra key or a wrong leaf shape fails `tsc` (compile-time parity, Req 24.11).
- `MessageKey` is the union of dotted paths to leaves of `Messages`, derived once in `i18n/keys.ts`. Key families built from ids (`modernization.catalog.apps.<id>.name`) are typed as template-literal unions over the id types, and data modules reference them as `MessageKey` values.
- A runtime test complements the compile-time check for what types cannot express: empty text, placeholder names and kinds, and plural shapes (section 14.8).

### 19.4 Interpolation grammar and typed parameters

Messages use a deliberately small grammar, parsed by `i18n/translator.ts`:

| Placeholder | Meaning | Parameter type | Formatter used |
|-------------|---------|----------------|----------------|
| `{name}` | plain text insert | `string \| number` | none, inserted unchanged |
| `{n:number}` | locale number | `number` | `formatters.number` |
| `{p:percent}` | percent, value in percent points | `number` | `formatters.percent` |
| `{d:date}`, `{dt:datetime}` | date, date and time in the user's time zone | ISO 8601 `string` | `formatters.date`, `formatters.dateTime` |
| `{c:usd}` | money from integer cents with `USD` code | `number` | `formatters.moneyWithCode` |
| `{ms:duration}` | duration from milliseconds | `number` | `formatters.duration` |
| `{items:list}` | list of plain text | `readonly string[]` | `formatters.list` |
| `{{` and `}}` | literal braces | n/a | n/a |

- `ParamsOf<K>` is derived from the literal `es` text of key `K` by a template-literal type that extracts the placeholders. `t(key, params)` requires exactly those parameters with those types. Keys without placeholders take no second argument. `msg(key, params)` (descriptor factory) has the same signature, so a descriptor built in a service or domain module is also type-checked.
- The runtime parity test (section 14.8) asserts that `en` and `pt-BR` use the same placeholder names and kinds as `es`.
- User-entered text is passed as a `{name}` parameter and inserted as plain text. It is never parsed as a message, so braces in user text have no effect (Req 25.14).
- Missing parameter at runtime: the placeholder resolves to an empty string and `onMissing` is called. In tests `onMissing` throws.

### 19.5 Plurals (Req 24.21)

A plural leaf is `{ one: string; other: string; many?: string }` and is selected with `Intl.PluralRules(intlTag).select(count)`. It must receive a numeric `count` parameter (typed from the `other` text, which must contain `{count:number}` or `{count}` where displayed). Categories without a text fall back to `other`. Examples are the number of displayed applications and the age in years. Dictionary authors follow CLDR rules (for example `pt-BR` selects `one` for 0 and 1).

### 19.6 Missing translations and fallback

1. Compile time: structure parity (19.3).
2. Test time: completeness, grammar and placeholder parity (14.8).
3. Runtime: `t(key)` uses the Active_Locale text. If it is missing or empty, it uses the `es` text and calls `onMissing(key, locale)`. It never returns the key (Req 24.12). If `es` is also missing, which the compiler prevents, it returns the localized `errors.generic` text.
4. Dynamic keys from an implementation that is not the mocks (for example an unknown error code from a real API) are not `MessageKey` typed. They go through `t.error`, which maps an unknown code to `errors.generic` (Req 25.12).
5. `onMissing` logs once per key in development, throws in tests, and is a no-op in production. An optional script reports dictionary keys that no source file references (warning only).

### 19.7 How components access translated content

Components call `const t = useT()` and render `t("common.actions.retry")`, `t("modernization.catalog.count", { count, total })` or `t.message(descriptor)`. Components never import dictionaries or build text by concatenation, and they do not branch on the Locale. Text and formats come only from `t` and `useFormatters()`. Where a component shows artifact text in another language (section 22.7), it sets `lang` on that element.

### 19.8 Catalogs, templates and blueprints (Req 24.10, 25.4)

| Data | Stable (not translated) | Localized through |
|------|------------------------|-------------------|
| Legacy applications | `id`, `technology` id, technology display name, `version`, `ageYears`, `complexity`, `criticality` ids | `nameKey`, `descriptionKey`, and labels for complexity and criticality ids |
| Templates | `id`, `traits`, `usageProfile`, `iconKey` | `nameKey`, `descriptionKey` |
| Steps | `AssessmentStepId`, `GenerationStepId`, order | `workflow.<kind>.steps.<id>.name` and `.description` |
| Architecture | service ids, AWS service names, layer ids, connection ids and kinds | category, description, responsibility, rationale, summary, layer titles, connection labels (all keys) |
| Cost | region ids, AWS names and codes, currency `USD`, service ids | notices, suffix, assumptions, basis texts, labels |
| Generated application blueprints | ids, view kinds, column ids, raw data | generated-app catalogs (section 22.2) |

### 19.9 Catalog search and ordering (Req 24.22, A22 pending)

`useLegacyCatalog` builds the search text of an application through a `CatalogSearchStrategy`. The default strategy, taken from Req 24.22, concatenates the name, description and technology display name resolved in the Active_Locale and matches case-insensitively with `toLowerCase()` on both sides (literal `includes`, edge case 2). An alternative strategy that indexes all three Locales can be swapped in without changing `filterLegacyApplications`. Ordering uses `formatters.collator` of the Active_Locale. Filters and selection are ids, so they stay valid when the Locale changes.

### 19.10 Authoring and review

`es` is written first. `en` and `pt-BR` are completed in the same change, and the build fails otherwise. The wording of `en` and `pt-BR` needs a review by a fluent reader before release (risk D-R7). A17 wording stays provisional until decided.

---

## 20. Locale-neutral message and error contracts (Req 25, 5.19)

### 20.1 Descriptors and where they replace text

```ts
function msg<K extends MessageKey>(key: K, ...args: ParamsArgs<K>): MessageDescriptor;   // typed factory, pure
```

| Item | Before (Spanish text) | Now | Resolved by |
|------|-----------------------|-----|-------------|
| Service error | `message: string` | `code` + `params` | `t.error(error)` → `errors.service.<code>` |
| Validation | strings in `errors` | `ValidationIssue { field, code, params }` | `t.error(issue)` → `errors.validation.<code>` |
| Step name and description | strings | step id | `workflow.<kind>.steps.<id>.name`/`.description` |
| Step status | strings | `StepStatus` | `workflow.status.<status>` |
| Activity message | string in events and state | `MessageDescriptor` (`{ key, params: { name } }`) | `t.message(descriptor)` |
| Architecture labels and explanations | strings | `*Key` fields and `MessageDescriptor`s | `t` / `t.message` |
| Cost descriptions and assumptions | strings | `basis` and `assumptions` descriptors | `t.message` |
| Report engine label | string | `engine` id | `modernization.report.engine.<id>` |
| Redirect reason | text | `MessageKey` in router state | `t` |

Services, mocks and domain modules never import `useT`, the translator or formatters (the only exception is HTML generation, section 22). They may import `msg` and the `Locale`, `MessageDescriptor` and key types.

### 20.2 Resolver

`Translator.resolve(descriptor)` is `t(descriptor.key, descriptor.params)` with the typed check relaxed, because the descriptor was type-checked when built. `Translator.error(x)` resolves `errors.service.<code>` or `errors.validation.<code>` with `x.params`, and falls back to `errors.generic` when the key does not exist (Req 25.12). The raw code is never the only text shown. The presentation layer is the only caller, through `useT`, `useAnnounce` and a few pure presentation helpers that receive a translator.

### 20.3 Simulation and Locale changes (Req 25.7 to 25.9, 5.19, 9.20)

- The reducer stores step ids, statuses, `percent`, `activityMessage: MessageDescriptor` and `error: ServiceError`. None of them holds text.
- `ProgressTimeline`, `ProgressSummary`, `ActivityMessage`, `SimulationErrorPanel` and the completion panel resolve descriptors at render. A Locale switch re-renders them in the new Locale in the same commit. The job, its timers, `runId`, `percent` and statuses are not touched, and the runner does not depend on the translator (section 5.3 item 9).
- The mock job runner picks the next activity descriptor from a table indexed by step and position, so the sequence of descriptors is the same with or without a switch, and the next message follows the same position.
- Announcements: `useAnnounce` accepts a descriptor and resolves it with the latest translator when sending. Announcements are driven by transitions of `runId`, step id and status. A Locale switch causes no transition, so earlier progress and completion are not announced again, and later announcements use the new Locale (Req 25.9).
- Failure: the stored `ServiceError` is displayed with `t.error`. After a switch the panel shows the same failed step and error in the new Locale. `RETRY` is unchanged and resumes from the failed step (Edge case 17).
- Auto-navigation after completion uses the same timer started by the runner, so its timing is unchanged (Req 25.9).

### 20.4 Validation

`validateCustomRequirements` stays a pure function without a Locale. It returns issues with codes and params. The form hook stores no text. Each field renders `t.error(issue)`, so errors that are open during a Locale switch change language with focus and values preserved. The same codes drive `aria-describedby` and the focus order on submit.

### 20.5 Replaceability

A real service must return the same `ServiceError.code` values, message keys and params. A service that returns an unknown code renders `errors.generic`. A contract test renders the screens with a stub `Services` that returns codes and keys only and asserts that all three Locales display text with no component change (Req 25.13). Services remain `Promise`-based, abortable and interface-typed (sections 7.1 and 7.3).

---

## 21. Locale-aware formatting (Req 26)

### 21.1 Mapping

`es → es-CL`, `en → en-US`, `pt-BR → pt-BR` (section 19.1). The mapping lives only in the locale registry.

### 21.2 `Formatters` (`src/i18n/formatters.ts`)

`createFormatters(locale: Locale): Formatters` is a pure factory. Intl objects are created lazily inside the returned object and cached in a `Map<Locale, Formatters>` keyed by Locale. No module-level formatter instance is bound to one Locale. The only consumers are `useFormatters()`, the translator (for typed placeholders) and the HTML generator. Components never call `Intl`, `toLocaleString` or `localeCompare` (lint rule).

```ts
interface Formatters {
  readonly locale: Locale;
  dateTime(iso: string, options?: { timeZone?: string }): string;     // spelled month, 24-hour clock, time zone name
  date(iso: string, options?: { timeZone?: string }): string;
  number(value: number, options?: { minFraction?: number; maxFraction?: number }): string;
  integer(value: number): string;
  percent(points: number, options?: { fractionDigits: number }): string;   // 12.5 means 12.5 %
  money(cents: number): string;                                       // "1.234,56" or "1,234.56"
  moneyWithCode(cents: number): string;                               // "1.234,56 USD" (no-break space before USD)
  duration(ms: number): string;                                       // "850 ms", "30 s", "1 min 5 s" with localized units
  list(items: readonly string[]): string;                             // Intl.ListFormat, conjunction
  pluralCategory(count: number): Intl.LDMLPluralRule;
  collator(): Intl.Collator;                                          // numeric, locale rules
}
```

### 21.3 Rules per type

| Type | Rule |
|------|------|
| Dates and times | Input is ISO 8601. `Intl.DateTimeFormat(intlTag)` with explicit component options: day, month `long`, year, hour, minute, second, `hourCycle: "h23"`, `timeZoneName: "short"`. `dateStyle` and `timeStyle` are not used because they cannot be combined with `timeZoneName`. The user's local time zone is the default, and `timeZone` can be given for tests and for the generated application (`"UTC"`). Invalid input throws `RangeError`. The month is spelled in every Locale, so numeric-only ambiguity cannot occur (Req 26.2). |
| Numbers | `Intl.NumberFormat(intlTag)`. Grouping is controlled by one configuration point, `FOUR_DIGIT_GROUPING`, in `i18n/formatters.ts`. Its value is a **provisional planning default** (`"always"`, mapped to `useGrouping: "always"`, so 1 000 and above show the separator). Final behavior depends on the resolution of A18, which is pending. It is not an architectural constraint: the other option (`"locale-default"`, the `Intl` default of omitting the separator for four digits in `es`) is a value of the same setting. `number`, `integer`, `money`, `percent` and the typed placeholders all read the same setting, so changing it requires no change in components or dictionaries. A feature check at first use detects engines without `useGrouping: "always"`, and a fallback inserts the Locale group separator, taken from `formatToParts` of a seven-digit sample, so behavior is the same. |
| Money | Input is an integer number of cents (`Number.isSafeInteger`, non-negative), otherwise `RangeError`. Digits come from `Intl.NumberFormat` with exactly two fraction digits and the grouping policy above, formatted from the integer part and cents (no float drift for amounts that appear in the demo). `moneyWithCode` appends a no-break space and `USD` in all Locales (D23, Req 26.4). |
| Percent | `Intl.NumberFormat(..., { style: "percent" })` from `points / 100` with `fractionDigits` set by the call site. Each place uses one constant for all Locales (cost difference uses 1) (Req 26.5). |
| Duration | `Intl.NumberFormat` with `style: "unit"`, `unitDisplay: "short"` for millisecond, second, minute and hour. Below one second it shows milliseconds, then seconds rounded to the nearest second, then minutes and seconds joined by a space. Negative or non-finite input throws `RangeError`. |
| Lists | `Intl.ListFormat(intlTag, { type: "conjunction" })`. |
| Plurals | `Intl.PluralRules(intlTag)`. |
| Ordering | `Intl.Collator(intlTag, { numeric: true })`. |

### 21.4 Consistency of totals (Req 26.7, Edge case 14)

Rows, totals and differences are integer cents computed once in the domain (`calculateCostComparison`, rounding once per line). The formatter only formats integers and never recomputes. Because every displayed value is the exact decimal rendering of an integer, the displayed total equals the sum of the displayed rows and the displayed difference equals the difference of the displayed totals in every Locale. A property test checks it per Locale.

### 21.5 Use outside React

`createFormatters` is a pure factory. The HTML generator calls it with the Generation_Locale and `timeZone: "UTC"` for the values that it formats at generation time. The embedded runtime script receives the Intl tag and the grouping policy as configuration (section 22.3).

### 21.6 State and services

Services and workflow state store ISO 8601 strings and numbers only (Req 26.6). Formatting happens at render time, so a Locale change reformats every visible value immediately (Req 26.1).

---

## 22. Generated application localization and theme independence (Req 10.22, 26.8, 27)

### 22.1 Capturing and retaining the Generation_Locale

```mermaid
sequenceDiagram
  participant U as User
  participant G as GenerationPage (useSimulationRunner)
  participant R as newAppReducer
  participant S as applicationGenerationService
  participant P as ResultPage
  U->>G: opens New App-1
  G->>R: GENERATION_START { runId, stepIds, locale: Active_Locale at this moment }
  R->>R: generationLocale = locale (only when idle)
  U->>G: changes Studio language (any time)
  Note over R: no action touches generationLocale
  G->>R: RETRY (after a failure)
  Note over R: generationLocale unchanged
  R-->>P: generation completed, generationLocale = captured value
  P->>S: generateApplication({ source, locale: generationLocale })
```

- Capture happens in `GENERATION_START`. The runner reads the Active_Locale from a ref at that moment. The value is stored in `newApp.generationLocale` and never written again until `CANCEL`, `RESET` or a `CONFIRM_SOURCE` with a different `sourceKey` clears it (Req 27.2, 27.11).
- Retry, a change on New App-1, a change on New App-2 and returning with the browser back button do not change it (A19, approved decision).
- `ResultPage` requests the application with `generationLocale`. The artifact resource is stored with `sourceKey` and `locale`, and the request effect depends on those two only. A Locale or theme change never triggers a request. If the HTML request fails and is retried, the retry uses the stored `generationLocale`.
- Back-navigation to New App-1 after completion does not run again (D13), so the captured Locale stays.
- The guard `generation.status !== "idle"` implies `generationLocale !== null` is a reducer invariant covered by a property test.
- Cache identity: `GeneratedApplication.id` derives from `sourceKey`, the Locale and the generator version, so the Blob URL registry (section 9.2) keeps one URL per artifact and never mixes Locales.

### 22.2 Generated-app catalogs

The generated application has its own typed text structure instead of reusing Studio keys, because the artifact is self-contained, must not change when Studio keys change, uses different wording, and is built outside React.

```
src/mocks/data/blueprints/
├─ shared/      generatedApp.{es,en,pt-BR}.ts       # page chrome, banner, navigation, buttons, search and filter text,
│                                                   # validation and empty states, table text, 12 business-domain labels,
│                                                   # generic custom-blueprint labels (Panel, Records, New record, Users and roles)
├─ crm/         structure.ts  text.{es,en,pt-BR}.ts  # ids, view kinds, column ids and types, raw numbers and ISO dates;
│                                                   # per-Locale titles, descriptions, KPI labels, column labels, synthetic row text
├─ inventory/ … projects/ customer-service/         # same layout for the 8 templates
└─ custom/      structure.ts                        # built from the user's requirements plus the shared catalog
```

- The catalogs use the same core as the Studio (`createTranslator` over a catalog type, the placeholder grammar and plural rules), so there is one implementation to test. Compile-time parity is enforced per blueprint with the same derived-type approach, and the runtime completeness tests of section 14.8 cover them.
- Scope (D19): these are **generated-application dictionaries**, part of the HTML-generation capability, and are not Quantum Studio interface dictionaries. They may live in the lazy-loaded generator chunk (all three Locales in that one chunk) and must be available when generation is requested. The chunk is prefetched when New App-1 starts so New App-2 does not wait, and `generateApplication` loads it on demand if it is not yet present. The startup-loading requirement for the Studio interface dictionaries (Req 24.5, section 19.2) does not apply to them, and Studio Locale switches never load them.
- `structure.ts` files hold no translatable text. Synthetic row cells are raw numbers, ISO dates or text keys.

### 22.3 Generation pipeline and localization

1. `generateApplication({ source, locale })` loads the generator chunk and builds the blueprint (template or custom).
2. `localize(blueprint, translator, formatters)` resolves keys with `createTranslator(catalogs, locale)`, pre-formats static values with `createFormatters(locale)` and `timeZone: "UTC"`, and inserts user-entered values as plain text.
3. `buildDocument(localizedBlueprint, { locale, runtimeConfig })` produces the string. It sets `<html lang="{locale}">`, `<meta charset="utf-8">` and a localized `<title>` built from the escaped application name.
4. The embedded runtime renders dynamic parts (sorting, filtering, new records, KPIs recomputed after a form submit) with `Intl` using the Intl tag, the grouping policy and `UTC` from `runtimeConfig`. Its strings come from the embedded dictionary slice of that Locale only (labels, validation messages, empty states). A jsdom test compares its output to `createFormatters(locale)` for sample values.
5. The result is stored as `GeneratedApplication { locale, html, … }` (section 6.4). The same string is used for the new tab, the download and the preview, with no later transformation (Req 27.8).

User-entered text (name, description, features, objectives, user types, "other" domain) is never translated. Predefined business-domain labels are translated into the Generation_Locale. AWS service names, product names and technical ids are not translated. The download filename is `slug(name) + ".html"` and does not depend on the Locale.

### 22.4 Theme independence

- The generator's stylesheet (`domain/html/styles.ts`) has its own light palette as constants. It does not import Studio tokens and does not read the Studio theme (Req 27.7).
- The document declares `<meta name="color-scheme" content="light">`, `:root { color-scheme: light }`, and sets explicit page and surface backgrounds. No CSS rule or script reads `prefers-color-scheme`. A test scans the output for it.
- In the Studio, the preview frame (border, header bar, spacing around the iframe) uses Studio tokens and changes with the theme. The iframe content stays light. The iframe element has a CSS class that sets `color-scheme: light` so the browser does not paint a dark canvas behind a transparent iframe. `sandbox="allow-scripts"` and `srcdoc` stay as in section 9.4.
- Switching Studio theme or OS theme does not reload, regenerate or modify the iframe `srcdoc`.

### 22.5 Escaping and security

Unchanged from sections 9.4 and 10.3 and applied in every Locale: `escapeHtml` for text, `serializeJsonForScript` for embedded data, `textContent` in the runtime, CSP meta. Catalog text is developer-authored but passes through the same escaping. Parameters with `<`, `&`, quotes and braces are inserted as text.

### 22.6 Preview, download and new tab

All three read `GeneratedApplication.html` from state. They are byte-identical, and the Locale and theme of the Studio are not inputs. The Blob type stays `text/html;charset=utf-8`.

### 22.7 Studio-side presentation and the pending A21

- New App-2 shows "language of the generated application" with the native name of `generationLocale`, resolved in the Active_Locale (Req 27.9, risk R22).
- Text that comes from the artifact (name and description for templates, view titles) is rendered with `lang={generationLocale}` so assistive technology pronounces it correctly.
- A21 (regenerate in another language) is not offered. Extension point: `generationLocale` is written by `GENERATION_START` only, and `generateApplication` already takes the Locale as an explicit input and keys the artifact by `(sourceKey, locale)`. A future control would add one reducer action and one button without changing existing contracts.

---

## 23. Theme architecture (Req 13.10, 23)

### 23.1 Types and resolution

`ThemePreference = "light" | "dark" | "system"`, `ResolvedTheme = "light" | "dark"`, default preference `system`.

`resolveTheme(preference, systemPrefersDark)` is a pure function in `src/preferences/theme.ts`:

| Preference | System dark | Resolved |
|------------|-------------|----------|
| `light` | any | Light |
| `dark` | any | Dark |
| `system` | true | Dark |
| `system` | false, unknown or `matchMedia` missing | Light |

### 23.2 `ThemeProvider`

- Scope: the provider owns every theme change **after** initialization (user selection and OS changes). It never repeats initialization.
- State: `preference` and `systemPrefersDark`, both taken from the initialization snapshot (the snapshot holds the value read from `matchMedia("(prefers-color-scheme: dark)")`).
- Subscribes to the media query `change` event (falls back to `addListener` and `removeListener` on old engines) for its lifetime. The listener updates `systemPrefersDark`, and `resolved` is derived. When the preference is `light` or `dark`, an OS change does not change the result (Edge case 20). The listener is removed on unmount.
- `setPreference(next)` validates the value, updates state, calls `applyThemeToDocument(resolve(next, systemPrefersDark))` synchronously in the same call, and writes through the store (guarded). Applying the attributes synchronously in the handler means the next paint already shows the new theme (≤ 100 ms, Req 23.8). The effect that follows is idempotent.
- `applyThemeToDocument(resolved)` and `resolveTheme(preference, systemPrefersDark)` are the same functions that `initializePreferences()` uses (section 23.3), so initial rendering and later changes cannot diverge. `useLayoutEffect` re-applies the theme whenever `resolved` changes, which covers OS-driven changes.
- The change is instant in every motion setting, with no theme transition at all, so Req 23.18 holds trivially.

### 23.3 Initial theme before first render (Req 19.12, 23.12)

**Single source of truth.** `src/preferences/initialPreferences.ts` exports `initializePreferences()`. It is the only code that reads the persisted theme and locale at startup, resolves `system` against the operating system preference, and applies the initial `<html>` state (`lang`, `html.dark`, `data-theme`, `color-scheme`). It builds on two shared pure helpers in `src/preferences/theme.ts`, `resolveTheme` and `applyThemeToDocument`, which are also used by `ThemeProvider`. It publishes a frozen snapshot (`{ preferences, resolvedTheme, systemPrefersDark }`) for the React application. There is no second implementation of resolution or DOM application anywhere.

| Layer | Responsibility | Must not |
|-------|----------------|----------|
| `initializePreferences()` (with `resolveTheme`, `applyThemeToDocument`) | Read persisted preferences with guarded storage access, fall back to defaults when storage is unavailable or invalid, resolve `system` from `prefers-color-scheme`, apply the initial DOM theme and `lang`, publish the snapshot | Depend on React or on any provider |
| Pre-paint entry `prepaint.ts`, built as a same-origin classic blocking script in `<head>` | Call `initializePreferences()` before the first paint, so there is no flash of the wrong theme | Contain its own logic, validation or constants |
| `bootstrapPreferences()` in `main.tsx` | Make the resolved preferences available to React: return the published snapshot, or call `initializePreferences()` once if the pre-paint script did not run (blocked, dev server, tests) | Resolve the theme, read storage itself or touch the DOM |
| `ThemeProvider` | Own every theme change after initialization: user selection, persistence through the store, and OS `prefers-color-scheme` changes, applying them with the same `resolveTheme` and `applyThemeToDocument` | Repeat initialization |
| `LocaleProvider` | Own locale changes after initialization and keep `<html lang>` in sync | Read storage directly |

Sequence and guarantees:
1. `index.html` declares `<meta name="color-scheme" content="light dark">`, and the base CSS gives `html` a token background, so the browser canvas is never the wrong color before the script runs.
2. The blocking pre-paint script runs before any `<body>` content and calls `initializePreferences()`. The first paint already has the final theme. It is same-origin and bundled in the build, with no external resource, so `script-src 'self'` is enough.
3. `main.tsx` calls `bootstrapPreferences()` before `createRoot().render()`. Both providers take their first state from the snapshot, so React's first render equals the DOM and no mount effect changes attributes.
4. If the pre-paint script cannot run, `bootstrapPreferences()` runs the same function before the first React render. The result is identical and only the pre-paint timing is lost. In the dev server the pre-paint entry is served through the same module.
5. `localStorage` unavailable, blocked or throwing: `initializePreferences()` uses the defaults (`system`, `es`) and the snapshot says so. A later user selection is kept in memory (section 18.3).
6. `system` support: the snapshot carries the OS preference read at initialization, and `ThemeProvider` subscribes to later changes.
7. Tests (section 14.11): one matrix test on `initializePreferences()`, a test that `bootstrapPreferences()` only returns or delegates, a smoke test of the built pre-paint script, and a Playwright first-paint recording. There is no parity test because there is no second implementation.
### 23.4 DOM contract

One function sets, together: `document.documentElement.classList.toggle("dark", resolved === "dark")`, `document.documentElement.dataset.theme = resolved`, and `document.documentElement.style.colorScheme = resolved`. The class feeds Tailwind `darkMode: "class"`, the data attribute is the test and styling indicator (Req 23.12), and `color-scheme` makes native controls, form fields and scrollbars match (Req 23.13). `lang` is updated by the Locale side (section 24.1).

### 23.5 Tokens for both themes

All component colors come from CSS custom properties defined in `styles/globals.css` under `:root` (Light) and `.dark` (Dark). Tailwind maps names to variables, and components use semantic utilities only (`bg-background`, `text-muted-foreground`, `border-border`, …). The token set (Light values are in section 13.4):

| Token | Light | Dark | Notes |
|-------|-------|------|-------|
| `--background` | `#FFFFFF` | `#0B1220` | page |
| `--surface` | `#F8FAFC` | `#0F172A` | alternating sections |
| `--card` | `#FFFFFF` | `#121B2E` | cards, sheets, dialogs, popovers |
| `--muted` | `#F1F5F9` | `#1E293B` | chips, table headers, skeleton base |
| `--border` | `#E2E8F0` | `#334155` | decorative dividers |
| `--border-strong` | `#64748B` | `#64748B` | input borders, outlines of controls, diagram strokes (≥ 3:1) |
| `--text` | `#0F172A` | `#E2E8F0` | body |
| `--text-muted` | `#475569` | `#94A3B8` | secondary text |
| `--heading` | `#0B1F44` | `#F1F5F9` | replaces direct use of `--navy-900` for headings |
| `--header-bg` / `--header-fg` | `#0B1F44` / `#FFFFFF` | `#0A1628` / `#F1F5F9` | header and mobile sheet header |
| `--primary` / `--primary-foreground` | `#1D4ED8` / `#FFFFFF` | `#60A5FA` / `#0B1220` | buttons, links |
| `--accent-ai` / `--accent-cyan` | `#6D28D9` / `#0E7490` | `#A78BFA` / `#22D3EE` | AI accents |
| `--success` / `--warning` / `--danger` | `#15803D` / `#B45309` / `#B91C1C` | `#4ADE80` / `#FBBF24` / `#F87171` | state text and icons |
| `--success-subtle` / `--warning-subtle` / `--danger-subtle` | `#F0FDF4` / `#FFFBEB` / `#FEF2F2` | `#052E16` / `#422006` / `#450A0A` | alert and badge backgrounds |
| `--ring` | `#1D4ED8` | `#93C5FD` | focus indicator, 2 px with 2 px offset |
| `--overlay` | `rgba(15,23,42,0.5)` | `rgba(2,6,23,0.7)` | dialog and sheet scrim |
| `--diagram-node-fill` / `--diagram-node-stroke` / `--diagram-edge` | alias of `--card` / `--border-strong` / `--text-muted` | same aliases, resolving to the Dark values above | diagram uses these tokens only |

The Dark values are proposals. The gate is the token-pair contrast test (section 14.11) and the computed-contrast checks in a browser (section 14.14). A value that fails is adjusted without changing component code. Dark keeps the same structure, rounded cards, icons and color roles as Light (Req 13.10), so the primary and accent colors are lighter tints of the Light hues.

Rules:
- Components, SVG and CSS never use fixed colors. SVG uses `currentColor` and token-based classes or `var(--token)`. A static test enforces it (section 14.11).
- Status meaning never relies on color alone (Req 23.16): icon plus text, patterns and line styles remain.
- The generated application does not use these tokens (section 22.4).

### 23.6 Components and elements needing explicit dark-theme validation

| Element | Dark-theme risk | Validated by |
|---------|-----------------|--------------|
| Header, mobile sheet, step indicator, navigation links (default, hover, active, `aria-current`) | Dark-on-dark headers, current-item contrast | axe contrast, screenshot |
| Cards, interactive cards, scenario cards, selected state | Selected state seen only by color, border contrast | screenshot, selected-state check with icon |
| Catalog table and card list, cost table, sticky first column, totals row, highlight badge | Row separators and zebra contrast, sticky column background | axe, screenshot |
| Form controls: input, textarea, select, labels, placeholders, counters, list fields, disabled and read-only | Placeholder contrast, border `3:1`, native control scheme | axe, `color-scheme` check |
| Error and validation text, alerts (info, success, warning, danger), redirect notice, blocked pop-up alert | Subtle backgrounds and text contrast | axe, screenshot |
| Badges for complexity, criticality and status | Icon plus text on subtle backgrounds | axe |
| Progress bar, timeline icons, spinner, completion panel | Track versus fill contrast, reduced-motion static icon | screenshot |
| Architecture diagram (nodes, strokes, arrowheads, number badges, legend, line styles) and stacked mobile flow | Strokes vanishing on dark, arrowheads, legend patterns | axe, screenshot, token test (strokes ≥ 3:1) |
| Preview frame and its header | Frame themed, iframe content light | screenshot, Playwright light-content check |
| Skeletons | Shimmer visible but not harsh | screenshot with frozen clock |
| Dialogs, alert dialogs, sheets, scrim (`--overlay`) | Scrim contrast, focus ring on overlay | axe, screenshot |
| Focus indicators on every control | Ring visible on dark surfaces and on `--primary` buttons | keyboard screenshot, token test (ring ≥ 3:1 on all surfaces) |
| Native scrollbars, `select` popups, date and number inputs | Light native UI in a dark page | `color-scheme` assertion, browser check |
| Not-found and error screens, `StandaloneHeader` | Rendered outside `AppShell` | axe and screenshot in both themes |

### 23.7 Selectors

- `ThemeSelector`: `fieldset` with a legend (accessible name in the Active_Locale), three native radio inputs visually styled as a segmented control, each with an icon (`Sun`, `Moon`, `Monitor`) and a text label (Claro, Oscuro, Sistema in `es`). The selected option has a check mark and `checked`/`aria-checked`, not color alone. Arrow keys move and select (native radio behavior), Tab leaves the group. It never remounts on change, so focus stays on it (Req 23.19).
- `LanguageSelector`: native `<select>` with an accessible name in the Active_Locale. Each `<option>` shows the native name ("Español", "English", "Português (Brasil)") and has its own `lang`. Native keyboard and mobile picker behavior apply.
- `PreferenceControls` groups both. Desktop (≥ 1024 px): inline in the header. Below 1024 px: a "Preferencias" group inside the menu sheet, two interactions away. Touch targets are at least 44 × 44 px on mobile. The group uses wrapping and `min-w-0`, so it never creates horizontal scrolling between 320 and 2560 px, and it does not overlap other header controls (Req 23.17, 24.19).
- Both selectors are rendered in `Header` and in `StandaloneHeader` (error and not-found), and call `setLocale` and `setPreference` only.

---

## 24. Accessibility and responsive behavior for Locale and theme (Req 18, 14.13, 23, 24)

### 24.1 Document language

`initializePreferences()` sets `<html lang>` before the first render (Req 24.14, section 23.3). `LocaleProvider` updates it in a layout effect on every Locale change. Language options carry their own `lang`. Artifact-derived text carries `lang={generationLocale}` (section 22.7). User-entered text is not tagged, because its language is unknown.

### 24.2 Document title

`useDocumentTitle(titleKey)` returns `"<t(titleKey)> · Quantum Studio"` and re-runs when the translator changes, so the title updates on a Locale switch without a route change (Req 24.15). The product name is not translated.

### 24.3 Announcements

`PreferenceAnnouncer` sends, after the first render only, one polite message per change:
- Locale change: `a11y.localeChanged` with the native name of the new language, resolved with the new Locale's translator (for example "Idioma cambiado a English").
- Theme change: `a11y.themeChanged` with the selected preference and, for `system`, the resolved theme, in the Active_Locale. It is also sent when only the resolved theme changes because of the OS (Req 23.19).
- Keyboard focus is never moved. The selectors are not remounted, and `useRouteFocus` ignores preference changes.
- Announcements are not queued twice for rapid changes: the last pending message replaces the previous one.

### 24.4 Contrast and visual states

Both themes meet 4.5:1 for normal text and 3:1 for large text, UI components, graphical objects and focus indicators in default, hover, focus, active, selected and error states (Req 23.14). The gate is the token-pair test plus computed-contrast checks in a real browser. State is never conveyed by color alone (section 23.5 rules).

### 24.5 Responsive behavior with translated text (Req 14.13, 24.20)

- No fixed-width buttons, labels or table columns. Text containers use `min-w-0`, wrapping and `overflow-wrap: anywhere` for long user text. Where truncation is used (long names, edge case 8), the full text is available through `title` and accessible text.
- `hyphens: auto` is allowed on running text because `lang` is set correctly.
- Layouts are verified with the longest translated text: each Locale has a long legacy application name and description, long labels on buttons and table headers, and the longest validation messages (fixtures listed in `localeFixtures.ts`). Playwright asserts no horizontal overflow and no clipping at 320 px for every screen, Locale and theme (section 14.14).
- Selectors: header inline from 1024 px, in the sheet below. Mobile touch targets are at least 44 × 44 px. Header layout is tested at 320, 768 and 1024 px with `pt-BR` labels.
- Mobile and desktop structural variants keep using `useBreakpoint` (D7). A Locale change does not change the breakpoint and so does not swap layouts.

### 24.6 Embedded content and generated HTML

- The preview `<iframe>` has a localized `title` (`a11y.preview.title`) in the Active_Locale. Its document language is the Generation_Locale and is independent of the Studio.
- The iframe is fluid in width, with a minimum height and no horizontal page scroll in the Studio at 320 px. The generated document is responsive on its own (Req 10.6).
- The theme of the preview frame follows the Studio, and the artifact stays light (section 22.4).
- The new tab and downloaded file are standalone documents. They carry their own `lang`, title and responsive layout.
