import { defineConfig, devices } from '@playwright/test'

const PORT = 4173
const isCI = Boolean(process.env.CI)

/** Pruebas en navegador real contra el build de producción servido con `vite preview` (design 16, Req 14.2, 20.13). */
export default defineConfig({
  testDir: './e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['list'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: 'es-CL',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    // Emulación móvil (tarea 16.4): solo los recorridos principales. No sustituye pruebas en dispositivos reales.
    { name: 'android-chrome', use: { ...devices['Pixel 7'] }, testMatch: /(smoke|modernization|newapp)\.spec\.ts/ },
    { name: 'ios-safari', use: { ...devices['iPhone 14'] }, testMatch: /(smoke|modernization|newapp)\.spec\.ts/ },
  ],
  webServer: {
    command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !isCI,
    timeout: 120_000,
  },
})


