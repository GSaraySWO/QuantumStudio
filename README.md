# Quantum Studio

Interactive enterprise demo with two independent workflows:

- **Quantum App Modernization**: legacy application catalog (search and filters), simulated 8-step assessment and assessment report.
- **Quantum Solution Development**: one of 8 templates, simulated 10-step generation, static application demo (embedded iframe and new tab, without download), proposed AWS architecture and regional cost comparison. The custom application tab remains visible with a **Coming soon** notice; its form and generation are unavailable.

Frontend only (React, TypeScript, Vite, Tailwind CSS). All data comes from mock services behind typed contracts (`src/services/contracts`). The only module that imports the mocks is `src/services/registry.ts`. Replacing the services with a real backend means changing `createDefaultServices` in `src/app/App.tsx`, not the UI.

## Run locally

```powershell
npm install
npm run dev          # http://localhost:5173
```

Production build and preview:

```powershell
npm run build
npm run preview      # http://localhost:4173
```

## Modernization sample reports

After the simulated assessment completes, `/modernizacion/informe` embeds a static sample report for the selected technology. **Mostrar en pantalla completa** opens the same report in a new tab or window, without Quantum Studio's interface (not the browser Fullscreen API).

| Technology | Catalog examples | Report |
|------------|------------------|--------|
| COBOL / IBM z/OS | legacy-01, legacy-02, legacy-03 | `public/qam/report/Cobol/pages/index.html` |
| Java 8 / Spring | legacy-04, legacy-05, legacy-06 | `public/qam/report/Java/pages/index.html` |
| Oracle Forms | legacy-07, legacy-08 | `public/qam/report/Oracle/pages/index.html` |
| Visual Basic 6 / SQL Server | legacy-09, legacy-10, legacy-15 | `public/qam/report/Vb6/pages/index.html` |
| .NET Framework 3.5 | legacy-11, legacy-12 | `public/qam/report/Net/pages/index.html` |
| PHP 5 / MySQL | legacy-13, legacy-14 | `public/qam/report/Php/pages/index.html` |

Node reports are not assigned because there are no Node.js examples in the current catalog. Sample report contents are not generated or personalized by the simulation and remain in their original language.

Publish all report directories, including their CSS, JavaScript and linked pages. Vite copies `public/qam/report` to `dist/qam/report`; serve those files directly rather than rewriting their URLs to the SPA entry point. The application verifies the report document before embedding it and offers a visible error and retry if unavailable.

These trusted local reports use a normal same-origin iframe to preserve their scripts, storage and navigation. Their existing external Chart.js, font and image dependencies require connectivity and compatible hosting security headers; the optional CSP below may need a report-specific policy to allow those dependencies and inline scripts.

## Development application demos

After generation, the result embeds the selected template's existing HTML demo automatically. **Abrir aplicación** opens that same static URL in a new tab, with `noopener noreferrer`. There is no demo download or Blob-based popup fallback.

| Template ID | Template | Demo |
|-------------|----------|------|
| crm | CRM Comercial | `public/qsd/01_crm_comercial.html` |
| inventory | Control de Inventario | `public/qsd/02_control_inventario.html` |
| employees | Gestión de Empleados | `public/qsd/03_gestion_empleados.html` |
| expenses | Gestión de Gastos | `public/qsd/04_gestion_gastos.html` |
| sales-dashboard | Tablero de Ventas | `public/qsd/05_tablero_ventas.html` |
| documents | Gestión Documental | `public/qsd/06_gestion_documental.html` |
| projects | Gestión de Proyectos | `public/qsd/07_gestion_proyectos.html` |
| customer-service | Portal de Atención al Cliente | `public/qsd/08_portal_atencion_cliente.html` |

The exhaustive mapping is in `src/domain/catalog/templateDemos.ts` and respects Vite's `BASE_URL`. The documents remain in their original Spanish; Quantum Studio's controls follow the selected language. These trusted, versioned demos use normal same-origin iframes, like Modernization reports, rather than the generated HTML's sandbox.

Vite copies `public/qsd` into `dist/qsd`. Publish all eight HTML files with exact case-sensitive names and serve their URLs directly, without rewriting them to the SPA shell. Loading verifies the requested document and its views; missing files, failed requests, or SPA fallback responses show an error and retry without preventing architecture or cost results. The demos contain inline scripts and styles: configure hosting CSP for these static paths accordingly.

The custom requirements model and internal HTML generator remain available in code for future enablement, but custom generation and result routes are blocked in the user-facing workflow.

## Demo query parameters

Add these to any URL, for example `http://localhost:5173/?velocidad=4&fallo=evaluacion:5`.

| Parameter | Effect |
|-----------|--------|
| `velocidad=N` | Divides simulation durations by `N` (greater than 0, up to 10). Default durations: assessment 30 s, generation 38 s. |
| `fallo=evaluacion:K` | Assessment step `K` (1 to 8) fails once. "Reintentar" resumes from that step. |
| `fallo=generacion:K` | Generation step `K` (1 to 10) fails once. |
| `fallo=html`, `fallo=arquitectura`, `fallo=costos` | The result section for the generated application, the architecture or the costs fails once and shows "Reintentar". |
| `fallo=catalogo`, `fallo=plantillas`, `fallo=informe` | Catalog, template list or report metadata fails once. |
| `:siempre` suffix | Makes any failure permanent, for example `fallo=generacion:3:siempre`. |

Several `fallo` parameters can be combined. Invalid values are ignored. The configuration is read once when the page loads.

## Quality checks

```powershell
npm run typecheck
npm run lint
npm test               # Vitest + Testing Library + vitest-axe
npm run test:e2e       # Playwright against the production build (vite preview)
npm run scan:security  # secrets and external URLs in src and dist
```

`npm run test:e2e` builds the app and serves it with `vite preview` on port 4173. It runs Chromium, Firefox and WebKit, plus Pixel 7 (Android Chrome) and iPhone 14 (iOS Safari) emulation for the main journeys. `src/test/bundle.test.ts` checks the build output (route chunks, generator chunk, size budget, no source maps) when `dist` exists.

## Browser support

The automated suite covers Chromium, Firefox and WebKit engines, plus mobile emulation of iOS Safari and Android Chrome through Playwright device profiles. Real iOS and Android devices are not tested automatically. "Abrir aplicación" is a normal new-tab link; the embedded demo remains available if opening a separate tab is restricted. No download alternative is offered.

## Bundle budget

| Chunk | Size (uncompressed / gzip) | Budget |
|-------|----------------------------|--------|
| Initial (`index-*.js`: React, router, Radix, services, catalog data) | ≈ 460 kB / 147 kB | 520 kB uncompressed (asserted in `src/test/bundle.test.ts`) |
| HTML generator and its 8 blueprints (`generateApplicationHtml-*.js`) | ≈ 36 kB / 11 kB | lazy-loaded for application metadata and the retained internal custom generator; template demos are served from `qsd` |
| Each route screen | 0.3 to 26 kB | |

## Hosting on AWS Amplify (documentation only)

Nothing in this repository deploys or changes AWS resources. Any deployment needs separate confirmation.

- Build settings: install `npm ci`, build `npm run build`, output directory `dist`.
- Single-page app rewrite: source `</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp)$)([^.]+$)/>`, target `/index.html`, type `200 (Rewrite)`. Client routes such as `/modernizacion/evaluacion` then load the app, and the app's guards redirect to the start of the workflow when there is no state.
- Optional security headers for the SPA (Amplify custom headers): `Content-Security-Policy: default-src 'self'; img-src 'self' data: blob:; frame-src 'self' blob:; style-src 'self' 'unsafe-inline'; script-src 'self'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`. The static demos under `/qsd/` require a separate policy permitting their inline scripts (for example via script hashes); the SPA's restrictive `script-src 'self'` policy alone will block their interactions. Modernization reports also require their own compatible policy.
- No environment variables or secrets are needed. Do not commit AWS credentials. Use an AWS profile or the Amplify console.
- The `?fallo=` and `?velocidad=` parameters also work on the hosted build.

## Requirements 20 and edge cases: test traceability

| Item | Test |
|------|------|
| 20.1 Mock services | `src/services/**/*.test.ts(x)` (mock services, infrastructure, contract suite, isolation), `src/test/replaceability.test.tsx` |
| 20.2 Navigation, redirects, restart, not found | `src/app/navigation.test.tsx`, `src/app/App.test.tsx`, `src/pages/ScenarioSelectorPage.test.tsx` |
| 20.3 Selection | `src/state/modernizationReducer.test.ts`, `src/features/modernization/modernization.journey.test.tsx`, `src/features/newapp/newapp.journey.test.tsx` |
| 20.4 Search and filters | `src/domain/catalog/filterLegacyApplications.test.ts`, `src/features/modernization/components/LegacyCatalogView.test.tsx` |
| 20.5 Custom requirement boundaries | `src/domain/validation/*.test.ts`, `src/features/newapp/newapp.journey.test.tsx` |
| 20.6 Modernization end to end (fake timers) | `src/app/simulation.fakeTimers.test.tsx`, `src/features/modernization/modernization.journey.test.tsx`, `e2e/modernization.spec.ts` |
| 20.7 New application end to end (template demos; custom Coming soon) | `src/app/simulation.fakeTimers.test.tsx`, `src/features/newapp/newapp.journey.test.tsx`, `e2e/newapp.spec.ts` |
| 20.8 Failure and retry | `src/hooks/useSimulationRunner.test.tsx`, journey tests, `e2e/failures.spec.ts` |
| 20.9 HTML generation | `src/domain/html/*.test.ts` |
| 20.10 Architecture | `src/domain/architecture/*.test.ts`, `src/features/newapp/architecture/*.test.tsx` |
| 20.11 Cost estimation | `src/domain/cost/*.test.ts`, `src/features/newapp/cost/cost.ui.test.tsx` |
| 20.12 No Chile region, disclaimers | `src/features/newapp/cost/cost.ui.test.tsx`, `src/features/newapp/newapp.journey.test.tsx`, `e2e/newapp.spec.ts` |
| 20.13 Responsive | `e2e/responsive.spec.ts`, `e2e/modernization.spec.ts`, `src/components/simulation/SimulationScreen.test.tsx` |
| 20.14 Static demo mapping, iframe and new tab | `src/features/newapp/components/GeneratedAppPanel.test.tsx`, `e2e/newapp.spec.ts` (retained Blob utilities have separate unit tests) |
| 20.15 Accessibility on each screen | `src/app/screens.a11y.test.tsx`, component axe tests |
| 20.16 Property-based tests | `src/state/simulationReducer.test.ts`, `src/state/newAppReducer.test.ts`, domain property tests |
| Edge case: double activation | `src/hooks/useSimulationRunner.test.tsx` (retry); retained internal launcher tests in `src/features/newapp/hooks/useGeneratedAppLauncher.test.ts` |
| Edge case: reload on a guarded screen | `src/app/navigation.test.tsx`, `e2e/modernization.spec.ts` |
| Edge case: back after completion does not rerun | `src/app/navigation.test.tsx`, `src/hooks/useSimulationRunner.test.tsx` |
| Edge case: source change clears the result | `src/state/newAppReducer.test.ts`, `src/features/newapp/newapp.journey.test.tsx` |
| Edge case: failure on the last step | `src/state/simulationReducer.test.ts`, `src/features/newapp/newapp.journey.test.tsx`, `e2e/failures.spec.ts` |
| Edge case: malicious text in the retained internal generator | `src/domain/html/*.test.ts` |
| Edge case: long names and large lists | `src/features/modernization/components/LegacyCatalogView.test.tsx`, `e2e/responsive.spec.ts` |

