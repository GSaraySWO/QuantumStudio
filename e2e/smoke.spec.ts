import { expect, test } from '@playwright/test'
import { VIEWPORTS } from './viewports'

const TITLE = 'Quantum Studio'

for (const name of ['mobile', 'desktop'] as const) {
  test(`el selector de escenarios se muestra en ${name} (${VIEWPORTS[name].width} px)`, async ({ page }) => {
    await page.setViewportSize(VIEWPORTS[name])
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1, name: TITLE })).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('lang', 'es')
    await expect(page.getByRole('link', { name: /Iniciar modernización/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Iniciar desarrollo/ })).toBeVisible()
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)
    expect(overflow).toBe(false)
  })
}
