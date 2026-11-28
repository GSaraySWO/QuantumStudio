import { expect, type Page } from '@playwright/test'

/** Parámetro de demostración que reduce las simulaciones a unos pocos segundos (design D10). */
export const FAST = 'velocidad=10'

export async function expectNoHorizontalOverflow(page: Page): Promise<void> {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
  expect(overflow, 'la página no debe desbordar horizontalmente').toBe(false)
}

/** Selecciona la aplicación heredada indicada en el catálogo (tabla o tarjetas según el ancho). */
export async function selectLegacyApp(page: Page, name: string): Promise<void> {
  await page.getByRole('radio', { name }).check()
}

/** Registra los `console.error` y errores no capturados de la página (tarea 19.2). */
export function collectConsoleErrors(page: Page): string[] {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (error) => errors.push(error.message))
  return errors
}
