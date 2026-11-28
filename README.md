# Quantum Studio

Interactive enterprise demo with two independent workflows:

- **Quantum App Modernization**: legacy application catalog (search and filters), simulated 8-step assessment and assessment report.
- **Quantum Solution Development**: one of 8 templates or custom requirements, simulated 10-step generation, generated HTML application (new tab, download and sandboxed preview), proposed AWS architecture and regional cost comparison.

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

The automated suite covers Chromium, Firefox and WebKit engines, plus mobile emulation of iOS Safari and Android Chrome through Playwright device profiles. Real iOS and Android devices are not tested automatically. In real Safari on iOS, "Abrir aplicación" relies on the browser allowing `window.open` from a click. If a pop-up blocker prevents it, the screen offers "Descargar HTML" instead.

## Bundle budget

| Chunk | Size (uncompressed / gzip) | Budget |
|-------|----------------------------|--------|
| Initial (`index-*.js`: React, router, Radix, services, catalog data) | ≈ 460 kB / 147 kB | 520 kB uncompressed (asserted in `src/test/bundle.test.ts`) |
| HTML generator and its 8 blueprints (`generateApplicationHtml-*.js`) | ≈ 36 kB / 11 kB | loaded only on the result screen |
| Each route screen | 0.3 to 26 kB | |

## Hosting on AWS Amplify (documentation only)

Nothing in this repository deploys or changes AWS resources. Any deployment needs separate confirmation.

- Build settings: install `npm ci`, build `npm run build`, output directory `dist`.
- Single-page app rewrite: source `</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp)$)([^.]+$)/>`, target `/index.html`, type `200 (Rewrite)`. Client routes such as `/modernizacion/evaluacion` then load the app, and the app's guards redirect to the start of the workflow when there is no state.
- Optional security headers (Amplify custom headers): `Content-Security-Policy: default-src 'self'; img-src 'self' data: blob:; frame-src 'self' blob:; style-src 'self' 'unsafe-inline'; script-src 'self'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`. The generated application opens from a `blob:` URL and carries its own CSP `<meta>`.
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
| 20.7 New application end to end (template and custom) | `src/app/simulation.fakeTimers.test.tsx`, `src/features/newapp/newapp.journey.test.tsx`, `e2e/newapp.spec.ts` |
| 20.8 Failure and retry | `src/hooks/useSimulationRunner.test.tsx`, journey tests, `e2e/failures.spec.ts` |
| 20.9 HTML generation | `src/domain/html/*.test.ts` |
| 20.10 Architecture | `src/domain/architecture/*.test.ts`, `src/features/newapp/architecture/*.test.tsx` |
| 20.11 Cost estimation | `src/domain/cost/*.test.ts`, `src/features/newapp/cost/cost.ui.test.tsx` |
| 20.12 No Chile region, disclaimers | `src/features/newapp/cost/cost.ui.test.tsx`, `src/features/newapp/newapp.journey.test.tsx`, `e2e/newapp.spec.ts` |
| 20.13 Responsive | `e2e/responsive.spec.ts`, `e2e/modernization.spec.ts`, `src/components/simulation/SimulationScreen.test.tsx` |
| 20.14 Blob URL | `src/utils/blobUrlRegistry.test.ts`, `src/features/newapp/hooks/useGeneratedAppLauncher.test.ts`, `e2e/newapp.spec.ts` |
| 20.15 Accessibility on each screen | `src/app/screens.a11y.test.tsx`, component axe tests |
| 20.16 Property-based tests | `src/state/simulationReducer.test.ts`, `src/state/newAppReducer.test.ts`, domain property tests |
| Edge case: double activation | `src/features/newapp/hooks/useGeneratedAppLauncher.test.ts`, `src/hooks/useSimulationRunner.test.tsx` (retry) |
| Edge case: reload on a guarded screen | `src/app/navigation.test.tsx`, `e2e/modernization.spec.ts` |
| Edge case: back after completion does not rerun | `src/app/navigation.test.tsx`, `src/hooks/useSimulationRunner.test.tsx` |
| Edge case: source change clears the result | `src/state/newAppReducer.test.ts`, `src/features/newapp/newapp.journey.test.tsx` |
| Edge case: failure on the last step | `src/state/simulationReducer.test.ts`, `src/features/newapp/newapp.journey.test.tsx`, `e2e/failures.spec.ts` |
| Edge case: malicious text | `src/features/newapp/newapp.journey.test.tsx`, `e2e/newapp.spec.ts`, `src/domain/html/*.test.ts` |
| Edge case: long names and large lists | `src/features/modernization/components/LegacyCatalogView.test.tsx`, `e2e/responsive.spec.ts` |

